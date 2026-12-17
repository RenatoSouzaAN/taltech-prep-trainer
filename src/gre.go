package main

import (
	"encoding/json"
	"io/fs"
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

// greData junta gre_tests.json dos pacotes num único JSON {verbal, quant, forms}.
// Bancos embutidos no data.json ficam no HTML; isto só acrescenta pacotes importados.
func greData() string {
	var verbal, quant, forms []json.RawMessage
	seenV, seenQ, seenF := map[string]bool{}, map[string]bool{}, map[string]bool{}
	for _, src := range greSources() {
		b, err := fs.ReadFile(src, "gre_tests.json")
		if err != nil {
			continue
		}
		var o struct {
			Verbal []json.RawMessage `json:"verbal"`
			Quant  []json.RawMessage `json:"quant"`
			Forms  []json.RawMessage `json:"forms"`
		}
		if json.Unmarshal(b, &o) != nil {
			continue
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
	}
	if len(verbal) == 0 && len(quant) == 0 && len(forms) == 0 {
		return ""
	}
	out, err := json.Marshal(map[string]any{
		"verbal": verbal,
		"quant":  quant,
		"forms":  forms,
	})
	if err != nil {
		return ""
	}
	return string(out)
}
