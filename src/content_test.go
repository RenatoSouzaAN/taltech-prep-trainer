package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// mkZip grava um zip com os arquivos dados (nome → conteúdo).
func mkZip(t *testing.T, files map[string]string) string {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	for n, c := range files {
		w, err := zw.Create(n)
		if err != nil {
			t.Fatal(err)
		}
		w.Write([]byte(c))
	}
	zw.Close()
	p := filepath.Join(t.TempDir(), "p.zip")
	os.WriteFile(p, buf.Bytes(), 0o644)
	return p
}

func manifest(id, typ, ver string) string {
	b, _ := json.Marshal(PackManifest{ID: id, Name: "Pacote " + id, Version: ver, Type: typ})
	return string(b)
}

const etsJSON = `{"version":"x","note":"n","tests":[{"id":"zz1","title":"Teste ZZ","kind":"toefl"}]}`

func TestPackImportEts(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	if etsData() != "" && embeddedEts() == nil {
		t.Fatal("sem pacote e sem embed, mas etsData não está vazio")
	}
	zp := mkZip(t, map[string]string{
		"ETS/manifest.json":       manifest("ets-toefl", "ets", "1"),
		"ETS/ets_tests.json":      etsJSON,
		"ETS/audio/zz1/L1_q1.ogg": "OggS-fake",
		"ETS/rubrics.json":        `{"toeflEmail":"R"}`,
	})
	pv, err := previewPack(zp)
	if err != nil || pv.ID != "ets-toefl" || pv.Existing != "" || len(pv.Tests) != 1 || pv.Files != 3 {
		t.Fatalf("preview %+v %v", pv, err)
	}
	var last int64
	p, err := importPack(zp, func(d, tot int64) { last = d })
	if err != nil || p.Error != "" || last == 0 {
		t.Fatalf("import %+v %v", p, err)
	}
	d := etsData()
	if !strings.Contains(d, `"zz1"`) {
		t.Fatalf("etsData %q", d)
	}
	if a, err := etsAudio("zz1/L1_q1"); err != nil || a == "" {
		t.Fatal(err)
	}
	if string(etsRubrics()) != `{"toeflEmail":"R"}` {
		t.Fatal("rubrics")
	}
	// reimportar com versão nova: preview mostra a instalada, substitui
	zp2 := mkZip(t, map[string]string{
		"manifest.json":  manifest("ets-toefl", "ets", "2"),
		"ets_tests.json": `{"tests":[{"id":"zz2"}]}`,
	})
	if pv, _ := previewPack(zp2); pv.Existing != "1" {
		t.Fatalf("existing %q", pv.Existing)
	}
	if _, err := importPack(zp2, nil); err != nil {
		t.Fatal(err)
	}
	if d := etsData(); strings.Contains(d, "zz1") || !strings.Contains(d, "zz2") {
		t.Fatalf("depois de substituir: %q", d)
	}
	if _, err := etsAudio("zz1/L1_q1"); err == nil {
		t.Fatal("áudio antigo ficou")
	}
	ps := installedPacks()
	if len(ps) != 1 || ps[0].Version != "2" {
		t.Fatalf("list %+v", ps)
	}
	if err := removePack("ets-toefl"); err != nil {
		t.Fatal(err)
	}
	if len(installedPacks()) != 0 || etsData() != "" && embeddedEts() == nil {
		t.Fatal("remoção")
	}
	if removePack("ets-toefl") == nil {
		t.Fatal("remover inexistente")
	}
}

func TestPackArquivos(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	zp := mkZip(t, map[string]string{
		"manifest.json":     manifest("meus-pdfs", "arquivos", "2026.11"),
		"Gramática/a.pdf":   "%PDF",
		"notas.txt":         "oi",
		"scripts/virus.exe": "MZ",
	})
	p, err := importPack(zp, nil)
	if err != nil || p.Files != 3 || len(p.List) != 3 {
		t.Fatalf("%+v %v", p, err)
	}
	open := map[string]bool{}
	for _, f := range p.List {
		open[f.Path] = f.Open
	}
	if !open["Gramática/a.pdf"] || !open["notas.txt"] || open["scripts/virus.exe"] {
		t.Fatalf("allowlist %+v", open)
	}
	if fp, err := packFilePath("meus-pdfs", "Gramática/a.pdf"); err != nil || !strings.HasSuffix(fp, "a.pdf") {
		t.Fatal(err)
	}
	for _, bad := range []string{"scripts/virus.exe", "../progresso.json", "/etc/passwd", "manifest.json", "nao.pdf", "..\\..\\x.pdf"} {
		if _, err := packFilePath("meus-pdfs", bad); err == nil {
			t.Fatalf("aceitou %q", bad)
		}
	}
	if _, err := packFilePath("../x", "a.pdf"); err == nil {
		t.Fatal("id inválido aceito")
	}
	if etsData() != "" && embeddedEts() == nil {
		t.Fatal("pacote de arquivos virou ETS")
	}
}

func TestPackRejeita(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	cases := map[string]map[string]string{
		"pac:sem_manifest":      {"a.txt": "x"},
		"pac:manifest_invalido": {"manifest.json": "{"},
		"pac:id_invalido":       {"manifest.json": manifest("../x", "ets", "1"), "a.txt": "x"},
		"pac:tipo_invalido":     {"manifest.json": manifest("abc", "exe", "1"), "a.txt": "x"},
		"pac:ets_invalido":      {"manifest.json": manifest("abc", "ets", "1"), "a.txt": "x"},
		"pac:vazio":             {"manifest.json": manifest("abc", "arquivos", "1")},
		"zip:caminho_invalido":  {"manifest.json": manifest("abc", "arquivos", "1"), "../../fora.txt": "x"},
	}
	for want, files := range cases {
		_, err := importPack(mkZip(t, files), nil)
		if err == nil || !strings.HasPrefix(err.Error(), want) {
			t.Errorf("%s: got %v", want, err)
		}
	}
	bad := filepath.Join(t.TempDir(), "x.zip")
	os.WriteFile(bad, []byte("não é zip"), 0o644)
	if _, err := previewPack(bad); err == nil || err.Error() != "pac:zip_invalido" {
		t.Fatal(err)
	}
	// nada sobrou na pasta (nem .tmp-)
	root, _ := contentRoot()
	if des, _ := os.ReadDir(root); len(des) != 0 {
		t.Fatalf("sobras: %v", des)
	}
	// o progresso nunca é tocado
	d, _ := appDir()
	if _, err := os.Stat(filepath.Join(d, "progresso.json")); err == nil {
		t.Fatal("criou progresso?")
	}
}

func TestPackMinAppVersion(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	greJSON := `{"verbal":[{"id":"v1","type":"SE","sentence":"The ___ was clear.","options":["a","b","c","d","e","f"],"answers":["a","b"]}]}`
	// Pack requiring 1.9.0 must import on 2.0.0-rc.1
	okManifest := `{"id":"gre-min19","name":"GRE min 1.9","version":"1","type":"gre","minAppVersion":"1.9.0"}`
	zp := mkZip(t, map[string]string{"manifest.json": okManifest, "gre_tests.json": greJSON})
	if _, err := previewPack(zp); err != nil {
		t.Fatalf("preview minAppVersion 1.9.0 on %s: %v", appVersion, err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatalf("import minAppVersion 1.9.0 on %s: %v", appVersion, err)
	}
	// Pack requiring a future release must be rejected
	future := `{"id":"gre-future","name":"Future","version":"1","type":"gre","minAppVersion":"9.9.9"}`
	zp2 := mkZip(t, map[string]string{"manifest.json": future, "gre_tests.json": greJSON})
	if _, err := previewPack(zp2); err == nil || !strings.HasPrefix(err.Error(), "pac:app_antiga:") {
		t.Fatalf("expected pac:app_antiga, got %v", err)
	}
	// Invalid minAppVersion
	bad := `{"id":"gre-badmin","name":"Bad","version":"1","type":"gre","minAppVersion":"not-a-ver"}`
	zp3 := mkZip(t, map[string]string{"manifest.json": bad, "gre_tests.json": greJSON})
	if _, err := previewPack(zp3); err == nil || err.Error() != "pac:min_app_invalido" {
		t.Fatalf("expected pac:min_app_invalido, got %v", err)
	}
}

func TestZipName(t *testing.T) {
	for in, want := range map[string]string{"a/b.txt": "a/b.txt", "a\\b": "a/b", "../a": "", "/a": "", "c:/x": "", "a/../../b": "", "./a": "a"} {
		if got := zipName(in); got != want {
			t.Errorf("%q → %q, quer %q", in, got, want)
		}
	}
}

// TREINO_ETS_PACK=/caminho/do/pacote-de-simulados.zip go test -run TestRealEtsPack
func TestRealEtsPack(t *testing.T) {
	zp := os.Getenv("TREINO_ETS_PACK")
	if zp == "" {
		t.Skip("TREINO_ETS_PACK não definido")
	}
	t.Setenv("APPDATA", t.TempDir())
	p, err := importPack(zp, nil)
	if err != nil || p.Error != "" || len(p.Tests) < 7 {
		t.Fatalf("%+v %v", p, err)
	}
	var o struct{ Tests []map[string]any }
	if json.Unmarshal([]byte(etsData()), &o) != nil || len(o.Tests) != len(p.Tests) {
		t.Fatal("etsData")
	}
	if _, err := etsAudio("flpt1/L1_q1"); err != nil {
		t.Fatal(err)
	}
	if officialRubric("toeflEmail") == "" {
		t.Fatal("rubric")
	}
	t.Logf("pacote ok: %d testes, %d arquivos, %d bytes", len(p.Tests), p.Files, p.Bytes)
}

// v1.6.0: "simulados" é o nome público do tipo; vira o id interno "ets" (pacotes antigos com "ets" continuam valendo).
func TestPackTipoSimulados(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	zp := mkZip(t, map[string]string{
		"manifest.json":       manifest("meus-simulados", "simulados", "1"),
		"ets_tests.json":      etsJSON,
		"audio/zz1/L1_q1.ogg": "OggS-fake",
	})
	pv, err := previewPack(zp)
	if err != nil || pv.Type != "ets" || len(pv.Tests) != 1 {
		t.Fatalf("preview %+v %v", pv, err)
	}
	if _, err := importPack(zp, func(int64, int64) {}); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(etsData(), `"zz1"`) {
		t.Fatal("pacote do tipo simulados não carregou")
	}
	ps := installedPacks()
	if len(ps) != 1 || ps[0].Type != "ets" || ps[0].Error != "" {
		t.Fatalf("lista %+v", ps)
	}
}

func TestPackGre(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	zp := mkZip(t, map[string]string{
		"manifest.json": manifest("gre-starter", "gre", "1"),
		"gre_tests.json": `{"verbal":[{"id":"x1","type":"SE"}],"quant":[{"id":"y1","type":"QC"}],"forms":[{"id":"form-a","title":"A"}]}`,
	})
	pv, err := previewPack(zp)
	if err != nil || pv.Type != "gre" || len(pv.Tests) != 1 || pv.Tests[0] != "form-a" {
		t.Fatalf("preview %+v %v", pv, err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"x1"`) || !strings.Contains(d, `"form-a"`) {
		t.Fatalf("greData %q", d)
	}
	if err := removePack("gre-starter"); err != nil {
		t.Fatal(err)
	}
	if greData() != "" {
		t.Fatal("gre data after remove")
	}
}

// Pacote sintético (sem conteúdo oficial): figuras + issuePrompts only / misturados.
func TestPackGreImagesAndIssuePrompts(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	// 1×1 PNG mínimo (bytes literais, não conteúdo oficial)
	tinyPNG := "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00\x01\x01\x01\x00\x18\xdd\x8d\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
	greJSON := `{
  "verbal":[{"id":"syn-v1","type":"SE","sentence":"The result was ___ and ___.","options":["mild","harsh","severe","gentle","acute","soft"],"answers":["harsh","severe"],"image":"img/fig.png"}],
  "quant":[{"id":"syn-q1","type":"QC","prompt":"Quantity A: 2 | Quantity B: 3","options":["A","B","Equal","Cannot"],"answer":"B","image":"img/fig.png"}],
  "issuePrompts":[{"id":"syn-iss-1","prompt":"Synthetic cities should fund public libraries.","instructions":"Discuss the extent to which you agree or disagree."}],
  "forms":[{"id":"syn-form","title":"Synthetic form","awa":{"usePractice":true,"promptIndex":0},"sections":[{"id":"V1","measure":"verbal","minutes":18,"items":["syn-v1"]}]}]
}`
	zp := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-synthetic", "gre", "1"),
		"gre_tests.json": greJSON,
		"img/fig.png":    tinyPNG,
	})
	pv, err := previewPack(zp)
	if err != nil || pv.Type != "gre" || len(pv.Tests) != 1 || pv.Tests[0] != "syn-form" {
		t.Fatalf("preview %+v %v", pv, err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"syn-v1"`) || !strings.Contains(d, `"syn-iss-1"`) || !strings.Contains(d, `"issuePrompts"`) {
		t.Fatalf("greData missing fields: %q", d)
	}
	// importer deve extrair img/*.png (sem filtro por extensão)
	dir, err := packDir("gre-synthetic")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(filepath.Join(dir, "img", "fig.png")); err != nil {
		t.Fatalf("img/fig.png not extracted: %v", err)
	}
	img, err := greImage("img/fig.png")
	if err != nil || img["mime"] != "image/png" || img["b64"] == "" {
		t.Fatalf("greImage %+v %v", img, err)
	}
	if _, err := greImage("../etc/passwd"); err == nil {
		t.Fatal("path traversal should fail")
	}
	if _, err := greImage("img/missing.png"); err == nil {
		t.Fatal("missing image should fail")
	}
	// pacote só com issuePrompts (sem verbal/quant/forms) continua válido
	zp2 := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-prompts-only", "gre", "1"),
		"gre_tests.json": `{"issuePrompts":[{"id":"only-1","prompt":"Only prompt.","instructions":"Agree or disagree."}]}`,
	})
	pv2, err := previewPack(zp2)
	if err != nil || len(pv2.Tests) != 1 || pv2.Tests[0] != "prompts" {
		t.Fatalf("prompts-only preview %+v %v", pv2, err)
	}
	if _, err := importPack(zp2, nil); err != nil {
		t.Fatal(err)
	}
	d2 := greData()
	if !strings.Contains(d2, `"only-1"`) || !strings.Contains(d2, `"syn-iss-1"`) {
		t.Fatalf("merged issuePrompts: %q", d2)
	}
}

func TestGreFormIDsIssuePromptsOnly(t *testing.T) {
	ids, err := greFormIDs([]byte(`{"issuePrompts":[{"id":"a","prompt":"x"}]}`))
	if err != nil || len(ids) != 1 || ids[0] != "prompts" {
		t.Fatalf("%v %v", ids, err)
	}
	if _, err := greFormIDs([]byte(`{}`)); err == nil {
		t.Fatal("empty gre_tests should fail")
	}
}

func TestPackGreLessonsAndTopics(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	greJSON := []string{
		`{"quant":[`,
		`{"id":"learn-q1","type":"MC","topic":"exponents-roots","prompt":"What is 2^3?","options":["6","8","9"],"answer":"8",`,
		`"solution":"2*2*2=8","solutionEn":"2*2*2=8",`,
		`"method":{"pt":["Multiplique 2 tres vezes."],"en":["Multiply 2 three times."]},`,
		`"optionNotes":[{"pt":"2*3=6","en":"2*3=6"},{"pt":"Correto.","en":"Correct."},{"pt":"3^2.","en":"That is 3^2."}]},`,
		`{"id":"learn-q2","type":"NE","topic":"exponents-roots","prompt":"3^2 =","accept":["9"],"answer":"9"},`,
		`{"id":"learn-q3","type":"QC","prompt":"A: 1 B: 2","options":["A","B","Equal","Cannot"],"answer":"B"}`,
		`],`,
		`"lessons":[`,
		`{"topic":"exponents-roots","order":1,"title":{"pt":"Potencias","en":"Exponents"},`,
		`"body":{"pt":"## Ideia\n\nUse am.\n","en":"## Idea\n\nUse am.\n"},`,
		`"examples":[{"problem":{"pt":"2^2","en":"2^2"},"steps":{"pt":["2*2"],"en":["2*2"]},"answer":{"pt":"4","en":"4"}}]},`,
		`{"topic":"unknown-custom-topic","order":99,"title":{"pt":"Custom","en":"Custom"},"body":{"pt":"x","en":"x"},"examples":[]}`,
		`]}`,
	}
	zp := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-learn", "gre", "1.3.0"),
		"gre_tests.json": strings.Join(greJSON, ""),
	})
	pv, err := previewPack(zp)
	if err != nil || pv.Type != "gre" || len(pv.Tests) != 1 || pv.Tests[0] != "bank" {
		t.Fatalf("preview %+v %v", pv, err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"learn-q1"`) || !strings.Contains(d, `"lessons"`) || !strings.Contains(d, `"exponents-roots"`) || !strings.Contains(d, `"unknown-custom-topic"`) || !strings.Contains(d, `"method"`) || !strings.Contains(d, `"optionNotes"`) {
		t.Fatalf("greData lessons/topics missing: %q", d)
	}
	ids, err := greFormIDs([]byte(`{"lessons":[{"topic":"circles","order":1,"title":{"pt":"C","en":"C"},"body":{"pt":"b","en":"b"}}]}`))
	if err != nil || len(ids) != 1 || ids[0] != "lessons" {
		t.Fatalf("lessons-only ids %v %v", ids, err)
	}
}

// Tiny 5-word vocab example for Sessão de hoje flashcards (not a full bank; tests only).
func TestPackGreLessonsV2ByID(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	greJSON := `{
  "lessonsSchema": 2,
  "lessons":[
    {"id":"np-div","section":"quant","topic":"number-properties","order":1,"title":{"pt":"Div","en":"Div"},"body":{"pt":"b","en":"b"},"keyFormulas":["$a|b$"],"requires":[]},
    {"id":"np-primes","section":"quant","topic":"number-properties","order":2,"title":{"pt":"Primos","en":"Primes"},"body":{"pt":"p","en":"p"},"keyFormulas":[],"requires":["np-div"]},
    {"topic":"circles","order":3,"title":{"pt":"C","en":"C"},"body":{"pt":"c","en":"c"}}
  ],
  "quant":[
    {"id":"q1","type":"MC","topic":"number-properties","subtopic":"np-div","prompt":"x?","options":["A","B"],"answer":"B","pplus":72}
  ]
}`
	zp := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-lessons-v2", "gre", "2.0.0"),
		"gre_tests.json": greJSON,
	})
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"np-div"`) || !strings.Contains(d, `"keyFormulas"`) || !strings.Contains(d, `"lessonsSchema":2`) || !strings.Contains(d, `"subtopic"`) || !strings.Contains(d, `"circles"`) {
		t.Fatalf("greData lessons v2 missing: %q", d)
	}
}

func TestPackGreDictionary(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	greJSON := `{
  "verbal":[{"id":"v-panned","type":"SE","stem":"The critics ____ the film.","options":["Panned","Praised"],"answers":["Panned"]}],
  "dictionary":[
    {"word":"panned","pos":"verb","meaning":{"en":"pack meaning","pt":"significado do pacote"},"example":"Pack example.","synonyms":["slammed"],"seenIn":["v-panned"]},
    {"word":"CustomPackWord","pos":"adj.","meaning":{"en":"only in pack","pt":"só no pacote"},"example":"A custom pack word.","synonyms":["unique"]},
    {"word":"","pos":"n.","meaning":{"en":"blank"}},
    {"meaning":{"en":"no word field"}}
  ]
}`
	zp := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-dict-a", "gre", "1"),
		"gre_tests.json": greJSON,
	})
	if _, err := previewPack(zp); err != nil {
		t.Fatal(err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"dictionary"`) || !strings.Contains(d, `"panned"`) || !strings.Contains(d, `"CustomPackWord"`) {
		t.Fatalf("greData dictionary missing: %q", d)
	}
	if !strings.Contains(d, `"v-panned"`) {
		t.Fatalf("greData should still include verbal: %q", d)
	}
	var o struct {
		Dictionary []struct {
			Word string `json:"word"`
		} `json:"dictionary"`
		Verbal []struct {
			ID string `json:"id"`
		} `json:"verbal"`
	}
	if err := json.Unmarshal([]byte(d), &o); err != nil {
		t.Fatal(err)
	}
	if len(o.Dictionary) != 2 {
		t.Fatalf("want 2 dictionary entries (blank word skipped), got %d in %q", len(o.Dictionary), d)
	}
	if len(o.Verbal) != 1 || o.Verbal[0].ID != "v-panned" {
		t.Fatalf("verbal merge: %+v", o.Verbal)
	}
	// Later pack id sorts after gre-dict-a; same word must not duplicate (first id wins).
	zp2 := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-dict-b", "gre", "1"),
		"gre_tests.json": `{"vocab":[{"id":"keep-valid","word":"zeal","definition":"enthusiasm"}],"dictionary":[{"word":"PANNED","pos":"v.","meaning":{"en":"later pack"}}]}`,
	})
	if _, err := importPack(zp2, nil); err != nil {
		t.Fatal(err)
	}
	d2 := greData()
	var o2 struct {
		Dictionary []struct {
			Word    string `json:"word"`
			Meaning struct {
				En string `json:"en"`
			} `json:"meaning"`
		} `json:"dictionary"`
	}
	if err := json.Unmarshal([]byte(d2), &o2); err != nil {
		t.Fatal(err)
	}
	nPanned := 0
	for _, e := range o2.Dictionary {
		if strings.EqualFold(e.Word, "panned") {
			nPanned++
			if e.Meaning.En != "pack meaning" {
				t.Fatalf("first pack should win for dictionary word, got %+v in %q", e, d2)
			}
		}
	}
	if nPanned != 1 {
		t.Fatalf("want exactly one panned entry, got %d in %q", nPanned, d2)
	}
}

func TestPackGreVocab(t *testing.T) {
	t.Setenv("APPDATA", t.TempDir())
	greJSON := `{
  "vocab":[
    {"id":"ex-abate","word":"abate","pos":"v.","definition":"to become less intense","example":"The storm finally began to abate.","synonyms":["subside","ease"]},
    {"id":"ex-cogent","word":"cogent","pos":"adj.","definition":"convincing","example":"a cogent argument"},
    {"id":"ex-banal","word":"banal","definition":"trite","example":"a banal remark"},
    {"id":"ex-candid","word":"candid","definition":"frank","example":"a candid reply"},
    {"id":"ex-defer","word":"defer","definition":"to postpone","example":"They decided to defer the meeting."}
  ]
}`
	zp := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-vocab-ex", "gre", "1"),
		"gre_tests.json": greJSON,
	})
	pv, err := previewPack(zp)
	if err != nil || pv.Type != "gre" || len(pv.Tests) != 1 || pv.Tests[0] != "vocab" {
		t.Fatalf("preview %+v %v", pv, err)
	}
	if _, err := importPack(zp, nil); err != nil {
		t.Fatal(err)
	}
	d := greData()
	if d == "" || !strings.Contains(d, `"ex-abate"`) || !strings.Contains(d, `"vocab"`) || !strings.Contains(d, `"abate"`) {
		t.Fatalf("greData vocab missing: %q", d)
	}
	ids, err := greFormIDs([]byte(greJSON))
	if err != nil || len(ids) != 1 || ids[0] != "vocab" {
		t.Fatalf("vocab-only ids %v %v", ids, err)
	}
	// entries without id/word are skipped by greData merge
	zp2 := mkZip(t, map[string]string{
		"manifest.json":  manifest("gre-vocab-bad", "gre", "1"),
		"gre_tests.json": `{"vocab":[{"id":"ok-1","word":"zeal","definition":"enthusiasm"},{"id":"","word":"nope","definition":"x"},{"word":"noid","definition":"x"}]}`,
	})
	if _, err := importPack(zp2, nil); err != nil {
		t.Fatal(err)
	}
	d2 := greData()
	if !strings.Contains(d2, `"ok-1"`) || strings.Contains(d2, `"nope"`) || strings.Contains(d2, `"noid"`) {
		t.Fatalf("vocab merge should keep only valid ids: %q", d2)
	}
}
