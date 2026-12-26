# TalTech Prep Trainer

<p align="center">English | <a href="README.pt-BR.md">Português</a></p>

<p align="center">
  <img src="docs/images/icon.png" alt="TalTech Prep Trainer icon" width="120">
</p>

<p align="center">
  <strong>Desktop study trainer for GRE and TOEFL iBT (Home Edition) preparation</strong>
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows-blue">
  <img alt="Go" src="https://img.shields.io/badge/Go-1.27.3+-00ADD8?logo=go">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green">
</p>

<p align="center">
  <img src="docs/images/hero.png" alt="TalTech Prep Trainer in light and dark mode" width="100%">
</p>

## About

TalTech Prep Trainer is a Windows desktop application I built to prepare for the GRE and TOEFL iBT exams as part of my application to TalTech's MSc program in Computer Science and AI. The app provides targeted practice for vocabulary, quantitative reasoning, essay writing, and speaking exercises, with progress tracking and performance analytics. When the interface is set to Portuguese, the app shows its original name, Treino TalTech. The executable (`TreinoTalTech.exe`) and the data folder keep that name in both languages.

Built entirely in Go using WebView2, the app runs as a native Windows application with a single-page HTML/CSS/JS interface embedded directly into the executable. All progress is saved locally with automatic schema migrations and backup support.

## Features

### GRE Preparation
- **Single GRE tab** with Today · Lessons · Quant · Verbal · Vocab: vocabulary (60 words in 4 sets), Verbal drills (TC/SE/RC), Quant Learn/Drill, curriculum session, and Lessons library
- **Verbal Reasoning drills**: Text Completion (1–3 blanks), Sentence Equivalence, Reading Comprehension (single, multi-answer, select-in-passage)
- **Review mistakes**: Track and practice words you got wrong
- **Pronunciation support**: IPA transcription and Web Speech API audio (slow mode available)
- **Per-set performance**: See your accuracy and progress for each word set
- **Quantitative Reasoning**: Quantitative comparison (QC), single and multiple-answer MC, numeric entry (including fraction boxes), data interpretation, on-screen calculator
- **Timed GRE practice**: Section or full-test mode matching the shorter GRE General structure (Issue 30 min; Verbal 12/18 + 15/23; Quant 12/21 + 15/26), with mark-for-review and score estimates labeled as estimates
- **Issue Essays**: Timed 30-minute Analyze an Issue practice with word count

### TOEFL Preparation
- **Writing tasks**: Email responses (7 minutes), academic discussion (10 minutes), sentence building exercises
- **Speaking practice**: Listen and repeat, interview questions
- **Scoring rubrics**: Self-evaluation with ETS-based rubric summaries
- **Practice tests**: Full TOEFL iBT practice tests in the 2026 format (Reading, Listening, Writing, Speaking) with official section timers and audio; Reading, Listening and Build a Sentence are scored automatically. Content comes from content packs you import (none is bundled)
- **Test review**: Reopen a finished practice test to see each answer marked right or wrong next to the correct answer
- **Speaking recording and transcription**: Record your answers; an offline speech model (whisper.cpp, downloaded on first use) transcribes them and gives an automatic score
- **Optional AI grading**: Grade essays and Speaking answers with OpenAI or Gemini using your own API key (stored encrypted by Windows)

### General Features
- **Progress tracking**: Detailed history of all practice sessions
- **Performance analytics**: Review your performance over time
- **Session persistence**: Sessions persist across tabs and app restarts
- **Theme support**: Light, dark, or system theme
- **Bilingual UI**: Portuguese and English interface options; the app name, window title and About panel follow the selected language
- **Data management**: Export, import, and reset your progress
- **Automatic backups**: Schema migrations create timestamped backups
- **Content packs**: Import practice tests or your own files as a `.zip` pack (see [Content packs](#content-packs))
- **In-app updates**: Check for, download and install new versions from Settings, with SHA-256 verification (see [Updates](#updates))

## Screenshots

<details open>
<summary><strong>Vocabulary Practice</strong></summary>

<p align="center">
  <img src="docs/images/01-vocab-question.png" alt="Vocabulary question with IPA pronunciation" width="80%">
  <br><em>Vocabulary question with IPA pronunciation and audio support</em>
</p>

<p align="center">
  <img src="docs/images/02-vocab-feedback.png" alt="Answer feedback" width="80%">
  <br><em>Immediate feedback with correct answer highlighted</em>
</p>

<p align="center">
  <img src="docs/images/03-vocab-sets.png" alt="Performance by set" width="80%">
  <br><em>Performance tracking by word set with expandable details</em>
</p>

</details>

<details>
<summary><strong>GRE Quantitative Reasoning</strong></summary>

<p align="center">
  <img src="docs/images/04-gre-quant.png" alt="GRE Quant question" width="80%">
  <br><em>Quantitative comparison questions with column comparison</em>
</p>

</details>

<details>
<summary><strong>Writing Practice</strong></summary>

<p align="center">
  <img src="docs/images/05-writing-timer.png" alt="Essay writing with timer" width="80%">
  <br><em>Issue essay editor with 30-minute timer and prompt display</em>
</p>

</details>

<details>
<summary><strong>Speaking Practice</strong></summary>

<p align="center">
  <img src="docs/images/06-speaking.png" alt="Speaking practice" width="80%">
  <br><em>Speaking exercises with rubrics and self-evaluation</em>
</p>

</details>

<details>
<summary><strong>Progress & Settings</strong></summary>

<p align="center">
  <img src="docs/images/07-progress.png" alt="Progress tracking" width="80%">
  <br><em>Detailed progress history and performance analytics</em>
</p>

<p align="center">
  <img src="docs/images/08-settings-dark.png" alt="Settings in dark mode" width="80%">
  <br><em>Settings panel with theme and language options, data management</em>
</p>

</details>

## Download & Installation

1. **Download** the latest release from the [Releases](https://github.com/RenatoSouzaAN/taltech-prep-trainer/releases) page
2. **Extract** the ZIP file to a folder of your choice
3. **Run** `TreinoTalTech.exe`

**Note**: Windows SmartScreen may show a warning because the executable is not digitally signed. Click "More info" then "Run anyway" to proceed.

**Requirements**: Windows 10/11 with WebView2 runtime (pre-installed on Windows 11 and recent Windows 10 updates)

### Progress Storage

Your progress is automatically saved to:
```
%APPDATA%\TreinoTalTech\progresso.json
```

The app handles schema migrations automatically and creates `.bak` backup files when updating your progress format. Your data is preserved across updates.

### Content packs

The app can import content packs (Settings > Content (packs) > "Import pack (.zip)"). No practice-test content ships with the app: the Practice tests tab uses only the packs you import, and shows "No practice-test content installed. Import a content pack in Settings." until then. Packs are installed to `%APPDATA%\TreinoTalTech\conteudo\<id>\`, survive app updates and can be removed from the same screen. Importing a pack with an existing `id` replaces the installed version.

A pack is a `.zip` with `manifest.json` at the root (or inside a single top-level folder):

```json
{
  "id": "my-practice-tests",
  "name": "My practice tests",
  "version": "1.0",
  "type": "simulados",
  "description": "Optional text"
}
```

| Field | Rules |
|---|---|
| `id` | Required. 2 to 48 characters: lowercase letters, digits, `-` or `_`. Used as the folder name. |
| `name` | Required, up to 100 characters. |
| `version` | Required, up to 30 characters. |
| `type` | Required: `simulados` (TOEFL practice tests), `gre` (GRE practice), or `arquivos` (your own files). |
| `description` | Optional, up to 2000 characters. |

Folder layout by type:

```
simulados (TOEFL)                    gre                         arquivos (your own files)
├── manifest.json                    ├── manifest.json           ├── manifest.json
├── ets_tests.json                   └── gre_tests.json          └── any folders/files
├── audio/<test id>/<clip>.ogg                                       (PDF, audio, video, images, text)
└── rubrics.json        (optional)
```

- `simulados`: `ets_tests.json` holds `{"tests": [{"id": "t1", "title": "...", "reading": [...], "listening": [...], "writing": {...}, "speaking": {...}}]}` in the app's format (test ids: lowercase letters and digits). Audio clips are referenced by name and read from `audio/<test id>/`. `rubrics.json` is optional and is used by the optional AI grading.
- `gre`: `gre_tests.json` holds original Verbal/Quant items and optional timed forms. See [docs/gre-content-packs.md](docs/gre-content-packs.md).
- `arquivos`: the app lists the files ("Show files") and opens them in their default Windows program. Executables and scripts are never opened.
- Limits: 4 GB uncompressed. Absolute paths, `..`, symlinks and duplicate names are rejected.

### Updates

Settings > Updates > "Check for updates" reads the public releases of this repository. If a newer version exists, "Download and install" downloads it, checks the SHA-256 when the release publishes one, replaces the program files and restarts. The progress folder is never touched. The daily automatic check can be turned off.

## Building from Source

**Prerequisites**: Go 1.27.3 or later

**Cross-compile for Windows from Linux/macOS**:
```bash
cd src
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags="-H windowsgui -s -w" -o ../TreinoTalTech.exe
```

Or use the provided Makefile:
```bash
make build
```

The `src/rsrc_windows_amd64.syso` file contains the compiled Windows resources (icon, manifest and version info) and is included in the repository. To regenerate it after editing `src/winres/winres.json`, install [go-winres](https://github.com/tc-hib/go-winres) (`go install github.com/tc-hib/go-winres@latest`) and run `make winres`.

## Running Tests

**Go tests** (storage and migrations):
```bash
cd src
go test -v
```

**UI tests** (requires Node.js, puppeteer-core, and Chrome):
```bash
cd src
node ui_test.js
```

## Project Structure

```
.
├── src/
│   ├── main.go                   # App entry point, WebView2 setup
│   ├── storage.go                # Progress storage and schema migrations
│   ├── storage_test.go           # Unit tests for storage
│   ├── dialogs_windows.go        # Native Windows file dialogs
│   ├── index.html                # Embedded single-page UI
│   ├── data.json                 # Vocabulary, questions, prompts
│   ├── ui_test.js                # Headless UI tests (Puppeteer)
│   ├── rsrc_windows_amd64.syso   # Compiled Windows resources
│   ├── go.mod / go.sum           # Go dependencies
│   └── winres/                   # Windows resource config and icon
├── tools/
│   ├── audit_shots.js            # Screenshot generation for audits
│   ├── sets_shots.js             # Screenshot generation for sets
│   ├── name_shots.js             # Top bar screenshots in English and Portuguese
│   ├── readme_shots.js           # README screenshots (English and Portuguese)
│   └── hero.js                   # Composes the README hero banner
├── docs/images/                  # README images (Portuguese copies in docs/images/pt/)
├── icon/                         # App icon assets
├── build_data.py                 # Script to generate data.json
├── Makefile                      # Build automation
├── LICENSE                       # MIT License
├── README.md                     # This file
└── README.pt-BR.md               # Portuguese (Brazil) version
```

## Technical Notes

- **Pure Go**: Built with [go-webview2](https://github.com/jchv/go-webview2), no cgo required
- **Cross-compilation**: Developed on Linux, compiled for Windows using `GOOS=windows`
- **Embedded UI**: HTML/CSS/JS packed into the Go binary at compile time
- **Local storage**: Progress saved to `%APPDATA%\TreinoTalTech\progresso.json`
- **Schema migrations**: Automatic backward-compatible updates with `.bak` backups
- **DPI-aware**: Window size adapts to Windows display scaling
- **Web Speech API**: Pronunciation support using browser speech synthesis
- **Single executable**: No external dependencies beyond WebView2 runtime

## Content & Attribution

The practice content in this app was created specifically for GRE and TOEFL preparation:

- **GRE Vocabulary**: The 60-word vocabulary list, definitions, and example sentences are original practice items created for this app
- **Text Completion & Sentence Equivalence**: Original practice sentences designed to reinforce vocabulary learning
- **GRE Quantitative / Verbal**: Original practice questions covering the current GRE General item types (including multi-blank TC, RC, MA, DI, fraction NE)
- **Today's session (Quant)**: one button follows the day's plan (Learn → soft-timed Drill), resumes where you left off, and reviews misses at the end
- **GRE Issue Essays**: Legacy prompts may quote the published Issue pool; timed GRE practice also includes original practice prompts
- **TOEFL Writing & Speaking**: Original practice tasks and prompts
- **Scoring Rubrics**: Rubric summaries based on official ETS scoring guides
- **Practice tests**: No practice-test content is included in this repository or in the releases; the Practice tests tab only uses content packs that you import yourself (see [Content packs](#content-packs))

**Disclaimer**: This application is not affiliated with, endorsed by, or sponsored by Educational Testing Service (ETS) or Tallinn University of Technology (TalTech). GRE and TOEFL are registered trademarks of ETS.

## Author

**Renato Souza**  
Computer Engineer & Full-Stack Developer

- GitHub: [@RenatoSouzaAN](https://github.com/RenatoSouzaAN)
- Website: [renatosouza.dev](https://renatosouza.dev)

Built as part of my application to TalTech's MSc in Computer Science and AI.

## License

MIT License. See [LICENSE](LICENSE) for details.

Copyright (c) 2026 Renato Souza
