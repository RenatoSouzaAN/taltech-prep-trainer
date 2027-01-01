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
// Longer tokens must be listed before shorter prefixes (\Leftrightarrow before
// \Rightarrow, \leq before \le).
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
	regexp.MustCompile(`<=`),
	regexp.MustCompile(`>=`),
	regexp.MustCompile(`==`),
	regexp.MustCompile(`!=`),
	regexp.MustCompile(`:=`),
}

var (
	displayMathRe = regexp.MustCompile(`(?s)\$\$(.+?)\$\$`)
	inlineMathRe  = regexp.MustCompile(`(?s)\$(.+?)\$`)
	outsideChainRe = regexp.MustCompile(`[^\s=$,;]{1,40}\s*=\s*[^\s=$,;]{1,40}\s*=\s*[^\s=$,;]{1,40}`)
)

func maskSkipEquals(s string) string {
	out := s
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
// Display math is taken first so the inner dollars are not parsed as inline math.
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

func stripMathRegions(s string) string {
	out := displayMathRe.ReplaceAllString(s, " ")
	out = inlineMathRe.ReplaceAllString(out, " ")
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

func chainedOutsideMathIn(s string) []string {
	stripped := stripMathRegions(s)
	stripped = maskSkipEquals(stripped)
	return outsideChainRe.FindAllString(stripped, -1)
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
		{`a <= b`, 0},
		{`a >= b`, 0},
		{`a == b`, 0},
		{`a != b`, 0},
		{`a := b`, 0},
		{`A-B=0 \Rightarrow A=B`, 2},
		{`a=b \Leftrightarrow b=a`, 2},
		{`a=b \iff b=a`, 2},
		{`n = d\cdot q + r \qquad 0 \le r < d`, 1},
		{`C=2\pi r=\pi d`, 2},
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
	if hits := chainedMathIn(`$A-B=0$ $\Rightarrow$ $A=B$`); len(hits) != 0 {
		t.Fatalf("split implication flagged: %v", hits)
	}
	if hits := chainedOutsideMathIn(`even = $2k$, odd = $2k+1$`); len(hits) != 0 {
		t.Fatalf("separate prose assignments flagged: %v", hits)
	}
	if hits := chainedOutsideMathIn(`so x = 2 = y on the line`); len(hits) != 1 {
		t.Fatalf("prose chain not flagged: %v", hits)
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
			for _, hit := range chainedOutsideMathIn(s) {
				failures = append(failures, fmt.Sprintf("%s prose chain: %s", path, hit))
			}
		})
	}
	if len(failures) > 0 {
		limit := len(failures)
		if limit > 40 {
			limit = 40
		}
		t.Fatalf("%d chained equalities remain:\n%s", len(failures), strings.Join(failures[:limit], "\n"))
	}
}
