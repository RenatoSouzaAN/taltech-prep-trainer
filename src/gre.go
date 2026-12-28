package main

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"io/fs"
	"path"
	"regexp"
	"strings"
)

// greSources: pacotes instalados do tipo "gre" (ordem por id via installedPacks).
func greSources() []fs.FS {
	var out []fs.FS
	for _, p := range installedPacks() {
		if p.Type == "gre" && p.Error == "" {
			out = append(out, packFS(p.ID))
		}
	}
	return out
}

// greData junta gre_tests.json dos pacotes num único JSON {verbal, quant, forms, issuePrompts, lessons, vocab, dictionary, lessonsSchema}.
// Bancos embutidos no data.json / BUILTIN_* ficam no HTML; isto só acrescenta pacotes importados.
// lessons v2: mescladas por id (fallback topic para packs antigos); primeiro pacote ganha.
// vocab (flashcards da Sessão de hoje) é mesclado por id; só vem de pacotes (não do banco embutido).
// dictionary (aba Dicionário) é mesclado por word (case-insensitive); primeiro pacote ganha.
func greData() string {
	var verbal, quant, forms, issues, lessons, vocab, dictionary []json.RawMessage
	seenV, seenQ, seenF, seenI, seenL, seenVoc, seenDict := map[string]bool{}, map[string]bool{}, map[string]bool{}, map[string]bool{}, map[string]bool{}, map[string]bool{}, map[string]bool{}
	lessonsSchema := 0
	for _, src := range greSources() {
		b, err := fs.ReadFile(src, "gre_tests.json")
		if err != nil {
			continue
		}
		var o struct {
			Verbal        []json.RawMessage `json:"verbal"`
			Quant         []json.RawMessage `json:"quant"`
			Forms         []json.RawMessage `json:"forms"`
			IssuePrompts  []json.RawMessage `json:"issuePrompts"`
			Lessons       []json.RawMessage `json:"lessons"`
			Vocab         []json.RawMessage `json:"vocab"`
			Dictionary    []json.RawMessage `json:"dictionary"`
			LessonsSchema int               `json:"lessonsSchema"`
		}
		if json.Unmarshal(b, &o) != nil {
			continue
		}
		if o.LessonsSchema > lessonsSchema {
			lessonsSchema = o.LessonsSchema
		}
		for _, raw := range o.Verbal {
			var id struct {
				ID string `json:"id"`
			}
			if json.Unmarshal(raw, &id) != nil || id.ID == "" || seenV[id.ID] {
				continue
			}
			seenV[id.ID] = true
			verbal = append(verbal, raw)
		}
		for _, raw := range o.Quant {
			var id struct {
				ID string `json:"id"`
			}
			if json.Unmarshal(raw, &id) != nil || id.ID == "" || seenQ[id.ID] {
				continue
			}
			seenQ[id.ID] = true
			quant = append(quant, raw)
		}
		for _, raw := range o.Forms {
			var id struct {
				ID string `json:"id"`
			}
			if json.Unmarshal(raw, &id) != nil || id.ID == "" || seenF[id.ID] {
				continue
			}
			seenF[id.ID] = true
			forms = append(forms, raw)
		}
		for _, raw := range o.IssuePrompts {
			var id struct {
				ID string `json:"id"`
			}
			if json.Unmarshal(raw, &id) != nil || id.ID == "" || seenI[id.ID] {
				continue
			}
			seenI[id.ID] = true
			issues = append(issues, raw)
		}
		for _, raw := range o.Lessons {
			var id struct {
				ID    string `json:"id"`
				Topic string `json:"topic"`
			}
			if json.Unmarshal(raw, &id) != nil {
				continue
			}
			key := strings.TrimSpace(id.ID)
			if key == "" {
				key = strings.TrimSpace(id.Topic)
			}
			if key == "" || seenL[key] {
				continue
			}
			seenL[key] = true
			lessons = append(lessons, raw)
		}
		for _, raw := range o.Vocab {
			var id struct {
				ID   string `json:"id"`
				Word string `json:"word"`
			}
			if json.Unmarshal(raw, &id) != nil || id.ID == "" || id.Word == "" || seenVoc[id.ID] {
				continue
			}
			seenVoc[id.ID] = true
			vocab = append(vocab, raw)
		}
		for _, raw := range o.Dictionary {
			var w struct {
				Word string `json:"word"`
			}
			if json.Unmarshal(raw, &w) != nil {
				continue
			}
			key := strings.ToLower(strings.TrimSpace(w.Word))
			if key == "" || seenDict[key] {
				continue
			}
			seenDict[key] = true
			dictionary = append(dictionary, raw)
		}
	}
	if len(verbal) == 0 && len(quant) == 0 && len(forms) == 0 && len(issues) == 0 && len(lessons) == 0 && len(vocab) == 0 && len(dictionary) == 0 {
		return ""
	}
	payload := map[string]any{
		"verbal":       verbal,
		"quant":        quant,
		"forms":        forms,
		"issuePrompts": issues,
		"lessons":      lessons,
		"vocab":        vocab,
		"dictionary":   dictionary,
	}
	if lessonsSchema > 0 {
		payload["lessonsSchema"] = lessonsSchema
	}
	out, err := json.Marshal(payload)
	if err != nil {
		return ""
	}
	return string(out)
}

// greImgPathRe: caminho relativo ao root do pacote, sem "..", só imagens comuns.
var greImgPathRe = regexp.MustCompile(`(?i)^[a-z0-9][a-z0-9_./-]*\.(png|jpe?g|gif|webp)$`)

func greImageMime(rel string) string {
	switch strings.ToLower(path.Ext(rel)) {
	case ".jpg", ".jpeg":
		return "image/jpeg"
	case ".gif":
		return "image/gif"
	case ".webp":
		return "image/webp"
	default:
		return "image/png"
	}
}

// greImage devolve {mime, b64} de uma figura do pacote gre (relativo ao root do zip).
// Procura em todos os pacotes gre instalados (primeiro que tiver o arquivo ganha).
func greImage(rel string) (map[string]string, error) {
	rel = path.Clean(strings.ReplaceAll(strings.TrimSpace(rel), "\\", "/"))
	if rel == "." || strings.HasPrefix(rel, "../") || strings.Contains(rel, "/../") || !greImgPathRe.MatchString(rel) {
		return nil, errors.New("gre:imagem_invalida")
	}
	for _, src := range greSources() {
		b, err := fs.ReadFile(src, rel)
		if err != nil || len(b) == 0 {
			continue
		}
		if len(b) > 8<<20 { // 8 MiB
			return nil, errors.New("gre:imagem_grande")
		}
		return map[string]string{
			"mime": greImageMime(rel),
			"b64":  base64.StdEncoding.EncodeToString(b),
		}, nil
	}
	return nil, errors.New("gre:imagem_ausente")
}
