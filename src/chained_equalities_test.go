package main

import (
	"encoding/json"
	"fmt"
	"os"
	"regexp"
	"strings"
	"testing"
	"unicode/utf8"
)

// skipEqTokens are sequences that contain '=' but are not equality operators.
// Longer tokens must be listed before shorter prefixes.
var skipEqTokens = []*regexp.Regexp{
	regexp.MustCompile(`\\Leftrightarrow`),
	regexp.MustCompile(`\\Rightarrow`),
	regexp.MustCompile(`\\Leftarrow`),
	regexp.MustCompile(`\\iff`),
	regexp.MustCompile(`\\neq`),
	regexp.MustCompile(`\\leq`),
	regexp.MustCompile(`\\geq`),
	regexp.MustCompile(`\\le([^a-zA-Z]|$)`),
	regexp.MustCompile(`\\ge([^a-zA-Z]|$)`),
	regexp.MustCompile(`≤`),
	regexp.MustCompile(`≥`),
	regexp.MustCompile(`≠`),
	regexp.MustCompile(`<=`),
	regexp.MustCompile(`>=`),
	regexp.MustCompile(`==`),
	regexp.MustCompile(`!=`),
	regexp.MustCompile(`:=`),
}

var (
	displayMathRe = regexp.MustCompile(`(?s)\$\$(.+?)\$\$`)
	inlineMathRe  = regexp.MustCompile(`(?s)\$(.+?)\$`)
	soWordRe = regexp.MustCompile(`(?i)(?:So|Then|Hence|Thus|Então|Logo|Portanto)\s+`)
)

// splitSentences splits on ". ", "! ", "? " (Go regexp has no lookbehind).
func splitSentences(line string) []string {
	var out []string
	start := 0
	for i := 0; i < len(line); i++ {
		c := line[i]
		if (c == '.' || c == '!' || c == '?') && i+1 < len(line) && (line[i+1] == ' ' || line[i+1] == '\t') {
			out = append(out, strings.TrimSpace(line[start:i+1]))
			// skip spaces
			j := i + 1
			for j < len(line) && (line[j] == ' ' || line[j] == '\t') {
				j++
			}
			start = j
			i = j - 1
		}
	}
	if start < len(line) {
		if tail := strings.TrimSpace(line[start:]); tail != "" {
			out = append(out, tail)
		}
	}
	return out
}

func maskSkipEquals(s string) string {
	// Protect factorial "n!=" / "n! =" so "!=" is not treated as inequality.
	protected := make([]byte, len(s))
	copy(protected, s)
	for i := 0; i+1 < len(s); i++ {
		if s[i] == '!' && s[i+1] == '=' {
			if i > 0 {
				prev := s[i-1]
				if (prev >= '0' && prev <= '9') || prev == ')' {
					protected[i] = ' '
					// keep '=' as a real equality sign
					continue
				}
			}
		}
	}
	out := string(protected)
	for _, re := range skipEqTokens {
		out = re.ReplaceAllStringFunc(out, func(m string) string {
			return strings.Repeat(" ", utf8.RuneCountInString(m))
		})
	}
	return out
}

func countEqualitySigns(s string) int {
	return strings.Count(maskSkipEquals(s), "=")
}

// extractMathRegions returns inner TeX of $$...$$ and $...$ spans.
func extractMathRegions(s string) []string {
	var regions []string
	masked := []byte(s)
	for _, m := range displayMathRe.FindAllStringSubmatchIndex(s, -1) {
		regions = append(regions, s[m[2]:m[3]])
		for i := m[0]; i < m[1]; i++ {
			masked[i] = ' '
		}
	}
	rest := string(masked)
	for _, m := range inlineMathRe.FindAllStringSubmatch(rest, -1) {
		regions = append(regions, m[1])
	}
	return regions
}

func stripMathDelimiters(s string) string {
	out := displayMathRe.ReplaceAllStringFunc(s, func(m string) string {
		sub := displayMathRe.FindStringSubmatch(m)
		if len(sub) > 1 {
			return " " + sub[1] + " "
		}
		return " "
	})
	out = inlineMathRe.ReplaceAllStringFunc(out, func(m string) string {
		sub := inlineMathRe.FindStringSubmatch(m)
		if len(sub) > 1 {
			return " " + sub[1] + " "
		}
		return " "
	})
	return out
}

func chainedMathIn(s string) []string {
	var hits []string
	for _, inner := range extractMathRegions(s) {
		if countEqualitySigns(inner) >= 2 {
			hits = append(hits, inner)
		}
	}
	return hits
}

func hasSentenceTerminator(s string) bool {
	return strings.ContainsAny(s, ".!?")
}

// multiEqUnits returns sentences (always) and undivided lines (no .!?) with 2+ '='
// after stripping LaTeX delimiters. Comparison operators ≤ ≥ ≠ and "==" are ignored.
func multiEqUnits(s string) []string {
	text := stripMathDelimiters(s)
	var hits []string
	for _, line := range strings.Split(text, "\n") {
		line = strings.TrimSpace(line)
		if line == "" {
			continue
		}
		if !hasSentenceTerminator(line) && countEqualitySigns(line) >= 2 {
			hits = append(hits, "line: "+trimHit(line))
		}
		for _, sent := range splitSentences(line) {
			if countEqualitySigns(sent) >= 2 {
				hits = append(hits, "sentence: "+trimHit(sent))
			}
		}
	}
	return hits
}

func soRestateHits(s string) []string {
	// Detect "= MID. So MID =" without regexp backreferences (RE2).
	text := stripMathDelimiters(s)
	var hits []string
	for _, m := range soWordRe.FindAllStringIndex(text, -1) {
		soStart, soEnd := m[0], m[1]
		eq := strings.LastIndex(text[:soStart], "=")
		if eq < 0 {
			continue
		}
		mid := strings.TrimSpace(text[eq+1 : soStart])
		mid = strings.Trim(mid, ".")
		mid = strings.TrimSpace(mid)
		if mid == "" || len(mid) > 80 {
			continue
		}
		rest := strings.TrimSpace(text[soEnd:])
		if !strings.HasPrefix(rest, mid) {
			continue
		}
		after := strings.TrimSpace(rest[len(mid):])
		if !strings.HasPrefix(after, "=") {
			continue
		}
		end := soEnd + len(mid) + 8
		if end > len(text) {
			end = len(text)
		}
		hits = append(hits, "so-restate: "+trimHit(text[eq:end]))
	}
	return hits
}

func trimHit(s string) string {
	s = strings.Join(strings.Fields(s), " ")
	if len(s) > 160 {
		return s[:160] + "…"
	}
	return s
}

func walkJSONStrings(v any, path string, fn func(path, s string)) {
	switch x := v.(type) {
	case map[string]any:
		for k, child := range x {
			walkJSONStrings(child, path+"/"+k, fn)
		}
	case []any:
		for i, child := range x {
			walkJSONStrings(child, fmt.Sprintf("%s[%d]", path, i), fn)
		}
	case string:
		fn(path, x)
	}
}

func loadJSONFile(t *testing.T, name string) any {
	t.Helper()
	b, err := os.ReadFile(name)
	if err != nil {
		t.Fatalf("read %s: %v", name, err)
	}
	var v any
	if err := json.Unmarshal(b, &v); err != nil {
		t.Fatalf("parse %s: %v", name, err)
	}
	return v
}

func TestCountEqualitySignsHeuristic(t *testing.T) {
	cases := []struct {
		in   string
		want int
	}{
		{`a^2+b^2=c^2`, 1},
		{`8 + (-3) = 8 - 3 = 5`, 2},
		{`x \le 2`, 0},
		{`x \leq 2`, 0},
		{`x \ge 2`, 0},
		{`x \geq 2`, 0},
		{`x \neq 2`, 0},
		{`x ≤ 2`, 0},
		{`x ≥ 2`, 0},
		{`x ≠ 2`, 0},
		{`a <= b`, 0},
		{`a >= b`, 0},
		{`a == b`, 0},
		{`a != b`, 0},
		{`a := b`, 0},
		{`A-B=0 \Rightarrow A=B`, 2},
		{`n = d\cdot q + r \qquad 0 \le r < d`, 1},
		{`C=2\pi r=\pi d`, 2},
		{`5!=5\cdot4\cdot3\cdot2\cdot1=120`, 2},
	}
	for _, tc := range cases {
		if got := countEqualitySigns(tc.in); got != tc.want {
			t.Errorf("countEqualitySigns(%q)=%d want %d", tc.in, got, tc.want)
		}
	}
}

func TestChainedMathDetector(t *testing.T) {
	if hits := chainedMathIn(`Pythagoras: $a^2+b^2=c^2$.`); len(hits) != 0 {
		t.Fatalf("single equality flagged: %v", hits)
	}
	if hits := chainedMathIn(`$8 + (-3) = 8 - 3 = 5$`); len(hits) != 1 {
		t.Fatalf("chain not flagged: %v", hits)
	}
	if hits := chainedMathIn(`$$C=2\pi r=\pi d$$`); len(hits) != 1 {
		t.Fatalf("display identity chain not flagged: %v", hits)
	}
	if hits := chainedMathIn(`$5!=5\cdot4\cdot3\cdot2\cdot1=120$`); len(hits) != 1 {
		t.Fatalf("factorial chain not flagged: %v", hits)
	}
	if hits := chainedMathIn(`$A-B=0$ $\Rightarrow$ $A=B$`); len(hits) != 0 {
		t.Fatalf("split implication flagged: %v", hits)
	}
}

func TestMultiEqSentenceAndLineDetector(t *testing.T) {
	// Two sentences, one '=' each — OK even on one physical line.
	if hits := multiEqUnits(`$KM = 2$. KN is KM + MN, which is $2 + 8$, so $KN = 10$.`); len(hits) != 0 {
		t.Fatalf("separate sentences flagged: %v", hits)
	}
	// One sentence with two '=' — bad.
	if hits := multiEqUnits(`Adding: $8 + (-3) = 8 - 3 = 5$.`); len(hits) == 0 {
		t.Fatalf("two equals in one sentence not flagged")
	}
	// Undivided line (no .!?) with two '=' — bad.
	if hits := multiEqUnits(`$5!=5\cdot4\cdot3\cdot2\cdot1=120$`); len(hits) == 0 {
		t.Fatalf("undivided factorial line not flagged")
	}
	// So-restating pattern — bad.
	if hits := soRestateHits(`$KN = KM + MN$. So $KM + MN = 2 + 8$.`); len(hits) == 0 {
		t.Fatalf("so-restate not flagged: %v", hits)
	}
	if hits := soRestateHits(`$KM = 2$. KN is KM + MN, which is $2 + 8$, so $KN = 10$.`); len(hits) != 0 {
		t.Fatalf("good prose flagged as so-restate: %v", hits)
	}
}

// brokenIsIsHits flags "$X$ is $Y$ is" / "$X$ é $Y$ é" prose that comes from
// wrongly rewriting a single equation "=" into "is"/"é".
func brokenIsIsHits(s string) []string {
	var hits []string
	// Use (?:\s|$|[^A-Za-z]) after the second is/é: Go \b treats "é" as non-word,
	// so "é\b" before a letter does not behave like English "is\b".
	res := []*regexp.Regexp{
		regexp.MustCompile(`(?i)\$[^$]+\$\s+is\s+\$[^$]+\$\s+is(?:\s|$|[^A-Za-z])`),
		regexp.MustCompile(`\$[^$]+\$\s+é\s+\$[^$]+\$\s+é(?:\s|$|[^A-Za-z])`),
		regexp.MustCompile(`(?i)\$[^$]+\$\s+is\s+\$[^$]+\$\s+é(?:\s|$|[^A-Za-z])`),
		regexp.MustCompile(`(?i)\$[^$]+\$\s+é\s+\$[^$]+\$\s+is(?:\s|$|[^A-Za-z])`),
	}
	for _, re := range res {
		for _, m := range re.FindAllString(s, -1) {
			hits = append(hits, "is-is: "+trimHit(m))
		}
	}
	return hits
}

var (
	corruptEqSo      = regexp.MustCompile(`=\s*so\$`)
	corruptEqSoCap   = regexp.MustCompile(`=\s*So\$`)
	corruptEqEntao   = regexp.MustCompile(`=\s*Então`)
	corruptBraceDot  = regexp.MustCompile(`\{\.\s*\}`)
	corruptZeroBrace = regexp.MustCompile(`0\{\.`)
	corruptLowerSo   = regexp.MustCompile(`\.\s+(so|then|então)\b`)
	corruptQueE      = regexp.MustCompile(`que é`)
	corruptBareE     = regexp.MustCompile(`(?i)(?:^|[^\w$])é(?:[^\w]|$)`)
	// Clear English-only mix markers that should not appear in PT lesson/solution fields.
	// (Bare loanwords like "Quantity" / "because" appear intentionally in bilingual PT copy.)
	corruptENInPT = regexp.MustCompile(`(?i)\b(which is|correct answer:|given:|use pythagoras)\b`)
)

// contentCorruptionHits flags known rewrite-corruption markers in a string.
func contentCorruptionHits(s string) []string {
	var hits []string
	for _, m := range corruptEqSo.FindAllString(s, -1) {
		hits = append(hits, "corrupt: "+trimHit(m))
	}
	for _, m := range corruptEqSoCap.FindAllString(s, -1) {
		hits = append(hits, "corrupt: "+trimHit(m))
	}
	for _, m := range corruptEqEntao.FindAllString(s, -1) {
		hits = append(hits, "corrupt: "+trimHit(m))
	}
	for _, m := range corruptBraceDot.FindAllString(s, -1) {
		hits = append(hits, "corrupt: "+trimHit(m))
	}
	for _, m := range corruptZeroBrace.FindAllString(s, -1) {
		hits = append(hits, "corrupt: "+trimHit(m))
	}
	for _, m := range corruptLowerSo.FindAllString(s, -1) {
		hits = append(hits, "corrupt-lower: "+trimHit(m))
	}
	return hits
}

func isEnglishContentPath(path string) bool {
	p := strings.ToLower(path)
	if strings.Contains(p, "solutionen") || strings.HasSuffix(p, "/en") || strings.Contains(p, "/en/") {
		return true
	}
	if strings.Contains(p, "prompten") || strings.Contains(p, "note/en") || strings.Contains(p, "name/en") {
		return true
	}
	// body.en leaf: .../body/en
	if strings.HasSuffix(p, "/body/en") || strings.Contains(p, ".body.en") {
		return true
	}
	return false
}

func isPortugueseContentPath(path string) bool {
	p := strings.ToLower(path)
	if strings.HasSuffix(p, "/pt") || strings.Contains(p, "/pt/") || strings.Contains(p, "note/pt") || strings.Contains(p, "name/pt") {
		return true
	}
	// data.json Portuguese solution field is "solution" (paired with solutionEn)
	if strings.Contains(p, "data.json") && strings.HasSuffix(p, "/solution") && !strings.Contains(p, "solutionen") {
		return true
	}
	return false
}

func TestBrokenIsIsDetector(t *testing.T) {
	if hits := brokenIsIsHits(`Note that $(-4)^2$ is $16$ is not the same`); len(hits) == 0 {
		t.Fatalf("EN $X$ is $Y$ is not flagged")
	}
	if hits := brokenIsIsHits(`Note that $(-4)^2 = 16$ is not the same`); len(hits) != 0 {
		t.Fatalf("good EN prose flagged: %v", hits)
	}
	if hits := brokenIsIsHits(`Observe que $(-4)^2$ é $16$ é diferente`); len(hits) == 0 {
		t.Fatalf("PT é…é not flagged")
	}
	if hits := brokenIsIsHits(`Observe que $(-4)^2 = 16$ não é o mesmo`); len(hits) != 0 {
		t.Fatalf("good PT prose flagged: %v", hits)
	}
}

func TestContentCorruptionDetector(t *testing.T) {
	if hits := contentCorruptionHits(`$$A= so$, que é $36\pi$`); len(hits) == 0 {
		t.Fatalf("= so$ not flagged")
	}
	if hits := contentCorruptionHits(`$$\text{B}= So$$`); len(hits) == 0 {
		t.Fatalf("= So$ not flagged")
	}
	if hits := contentCorruptionHits(`= Então$$`); len(hits) == 0 {
		t.Fatalf("= Então not flagged")
	}
	if hits := contentCorruptionHits(`$3 \div 4 = 0{. }75$`); len(hits) == 0 {
		t.Fatalf("{. } not flagged")
	}
	if hits := contentCorruptionHits(`0{.5}`); len(hits) == 0 {
		t.Fatalf("0{. not flagged")
	}
	if hits := contentCorruptionHits(`works. so $n = 5$`); len(hits) == 0 {
		t.Fatalf("lowercase so after period not flagged")
	}
	if hits := contentCorruptionHits(`$KM = 2$. KN is longer.`); len(hits) != 0 {
		t.Fatalf("good prose flagged: %v", hits)
	}
}

func TestBuiltinNoChainedEqualities(t *testing.T) {
	files := []string{
		"builtin_lessons.json",
		"builtin_formulas.json",
		"data.json",
		"builtin_dictionary.json",
	}
	var failures []string
	for _, name := range files {
		root := loadJSONFile(t, name)
		walkJSONStrings(root, name, func(path, s string) {
			for _, inner := range chainedMathIn(s) {
				failures = append(failures, fmt.Sprintf("%s math chain: $%s$", path, inner))
			}
			for _, hit := range multiEqUnits(s) {
				failures = append(failures, fmt.Sprintf("%s %s", path, hit))
			}
			for _, hit := range soRestateHits(s) {
				failures = append(failures, fmt.Sprintf("%s %s", path, hit))
			}
			for _, hit := range brokenIsIsHits(s) {
				failures = append(failures, fmt.Sprintf("%s %s", path, hit))
			}
			for _, hit := range contentCorruptionHits(s) {
				failures = append(failures, fmt.Sprintf("%s %s", path, hit))
			}
			if isEnglishContentPath(path) {
				if corruptQueE.FindString(s) != "" {
					failures = append(failures, fmt.Sprintf("%s EN has 'que é'", path))
				}
				// Standalone Portuguese "é" used as equality glue in EN (not "café" etc.)
				if strings.Contains(s, " é ") {
					failures = append(failures, fmt.Sprintf("%s EN has ' é '", path))
				}
			}
			if isPortugueseContentPath(path) {
				for _, m := range corruptENInPT.FindAllString(s, -1) {
					failures = append(failures, fmt.Sprintf("%s PT has EN %q", path, m))
				}
			}
		})
	}
	if len(failures) > 0 {
		limit := len(failures)
		if limit > 50 {
			limit = 50
		}
		t.Fatalf("%d chained/multi equalities remain:\n%s", len(failures), strings.Join(failures[:limit], "\n"))
	}
}
