# Treino TalTech

<p align="center"><a href="README.md">English</a> | Português</p>

<p align="center">
  <img src="docs/images/icon.png" alt="Ícone do Treino TalTech" width="120">
</p>

<p align="center">
  <strong>Treinador de estudos para desktop, feito para a preparação para o GRE e o TOEFL iBT (Home Edition)</strong>
</p>

<p align="center">
  <img alt="Plataforma" src="https://img.shields.io/badge/platform-Windows-blue">
  <img alt="Go" src="https://img.shields.io/badge/Go-1.27.3+-00ADD8?logo=go">
  <img alt="Licença" src="https://img.shields.io/badge/license-MIT-green">
</p>

<p align="center">
  <img src="docs/images/hero-pt.png" alt="Treino TalTech nos modos claro e escuro" width="100%">
</p>

## Sobre

O Treino TalTech é um aplicativo para Windows que eu criei para me preparar para o GRE e o TOEFL iBT, como parte da minha candidatura ao mestrado (MSc) em Computer Science and AI da TalTech. Ele oferece prática direcionada de vocabulário, raciocínio quantitativo, redação e fala, com acompanhamento do progresso e estatísticas de desempenho. Com a interface em inglês, o app aparece como TalTech Prep Trainer. O executável (`TreinoTalTech.exe`) e a pasta de dados mantêm o mesmo nome nos dois idiomas.

O app é feito inteiramente em Go com WebView2 e roda como um aplicativo nativo do Windows, com uma interface de página única em HTML/CSS/JS embutida no próprio executável. Todo o progresso fica salvo no seu computador, com migrações automáticas de formato e suporte a backup.

## Recursos

### Preparação para o GRE
- **Uma aba GRE** com Hoje · Lições · Quant · Verbal · Vocab: vocabulário (60 palavras em 4 conjuntos), Verbal (TC/SE/RC), Quant Aprender/Treino, sessão do dia e biblioteca de lições
- **Verbal Reasoning**: Text Completion (1–3 lacunas), Sentence Equivalence, Reading Comprehension (uma, múltiplas, select-in-passage)
- **Revisar erros**: as palavras que você errou ficam guardadas para você praticar de novo
- **Pronúncia**: transcrição IPA e áudio pela Web Speech API (com modo devagar)
- **Desempenho por conjunto**: veja seu aproveitamento e o quanto já avançou em cada conjunto de palavras
- **Raciocínio quantitativo**: QC, MC, múltiplas respostas, Numeric Entry (com fração), data interpretation e calculadora na tela
- **Prática GRE cronometrada**: seção ou teste completo no formato curto (Issue 30 min; Verbal 12/18 + 15/23; Quant 12/21 + 15/26), marcar para revisar e estimativas de nota rotuladas como estimativas
- **Redação Issue**: prática Analyze an Issue de 30 minutos com contagem de palavras

### Preparação para o TOEFL
- **Writing**: Write an Email (7 minutos), Academic Discussion (10 minutos) e Build a Sentence
- **Speaking**: Listen and Repeat e Take an Interview
- **Rubricas**: autoavaliação com resumos das rubricas da ETS
- **Simulados**: simulados completos do TOEFL iBT no formato de 2026 (Reading, Listening, Writing, Speaking), com o tempo oficial de cada seção e áudio; Reading, Listening e Build a Sentence têm correção automática. O conteúdo vem de pacotes que você importa (nenhum vem com o app)
- **Revisão do simulado**: reabra um simulado concluído para ver cada resposta marcada como certa ou errada, ao lado da resposta correta
- **Gravação e transcrição do Speaking**: grave suas respostas; um modelo de fala offline (whisper.cpp, baixado no primeiro uso) transcreve e dá uma nota automática
- **Correção por IA (opcional)**: corrija redações e respostas de Speaking com OpenAI ou Gemini usando sua própria chave de API (guardada com criptografia do Windows)

### Recursos gerais
- **Acompanhamento do progresso**: histórico detalhado de todas as sessões de estudo
- **Estatísticas de desempenho**: acompanhe sua evolução ao longo do tempo
- **Sessões preservadas**: a sessão em andamento continua de onde parou, mesmo trocando de aba ou fechando o app
- **Temas**: claro, escuro ou seguindo o sistema
- **Interface bilíngue**: português e inglês; o nome do app, o título da janela e o painel Sobre acompanham o idioma escolhido
- **Gerenciamento de dados**: exporte, importe e zere seu progresso
- **Backups automáticos**: as migrações de formato criam backups com data e hora
- **Pacotes de conteúdo**: importe simulados ou seus próprios arquivos em um pacote `.zip` (veja [Pacotes de conteúdo](#pacotes-de-conteúdo))
- **Atualizações pelo app**: procure, baixe e instale versões novas pelas Configurações, com verificação SHA-256 (veja [Atualizações](#atualizações))

## Capturas de tela

<details open>
<summary><strong>Prática de vocabulário</strong></summary>

<p align="center">
  <img src="docs/images/pt/01-vocab-question.png" alt="Questão de vocabulário com pronúncia IPA" width="80%">
  <br><em>Questão de vocabulário com pronúncia IPA e áudio</em>
</p>

<p align="center">
  <img src="docs/images/pt/02-vocab-feedback.png" alt="Correção da resposta" width="80%">
  <br><em>Correção na hora, com a resposta certa destacada</em>
</p>

<p align="center">
  <img src="docs/images/pt/03-vocab-sets.png" alt="Desempenho por conjunto" width="80%">
  <br><em>Desempenho por conjunto de palavras, com detalhes</em>
</p>

</details>

<details>
<summary><strong>GRE Quantitative Reasoning</strong></summary>

<p align="center">
  <img src="docs/images/pt/04-gre-quant.png" alt="Questão do GRE Quant" width="80%">
  <br><em>Questões de Quantitative Comparison, comparando as duas colunas</em>
</p>

</details>

<details>
<summary><strong>Prática de Writing</strong></summary>

<p align="center">
  <img src="docs/images/pt/05-writing-timer.png" alt="Redação com cronômetro" width="80%">
  <br><em>Editor da redação Issue com cronômetro de 30 minutos e o tema na tela</em>
</p>

</details>

<details>
<summary><strong>Prática de Speaking</strong></summary>

<p align="center">
  <img src="docs/images/pt/06-speaking.png" alt="Prática de speaking" width="80%">
  <br><em>Exercícios de fala com rubricas e autoavaliação</em>
</p>

</details>

<details>
<summary><strong>Progresso e Configurações</strong></summary>

<p align="center">
  <img src="docs/images/pt/07-progress.png" alt="Acompanhamento do progresso" width="80%">
  <br><em>Histórico de progresso e estatísticas de desempenho</em>
</p>

<p align="center">
  <img src="docs/images/pt/08-settings-dark.png" alt="Configurações no modo escuro" width="80%">
  <br><em>Configurações de tema, idioma e gerenciamento de dados</em>
</p>

</details>

## Download e instalação

1. **Baixe** a versão mais recente na página de [Releases](https://github.com/RenatoSouzaAN/taltech-prep-trainer/releases)
2. **Extraia** o arquivo ZIP em uma pasta de sua escolha
3. **Abra** o `TreinoTalTech.exe`

**Observação**: o Windows SmartScreen pode mostrar um aviso porque o executável não tem assinatura digital. Clique em "Mais informações" e depois em "Executar assim mesmo".

**Requisitos**: Windows 10/11 com o runtime do WebView2 (já vem instalado no Windows 11 e nas atualizações recentes do Windows 10)

### Onde o progresso fica salvo

Seu progresso é salvo automaticamente em:
```
%APPDATA%\TreinoTalTech\progresso.json
```

O app cuida das migrações de formato sozinho e cria arquivos de backup `.bak` sempre que o formato do progresso muda. Seus dados são preservados entre as atualizações.

### Pacotes de conteúdo

O app importa pacotes de conteúdo (Configurações > Conteúdo (pacotes) > "Importar pacote (.zip)"). Nenhum conteúdo de simulado vem com o app: a aba Simulados usa só os pacotes que você importar e, até lá, mostra "Nenhum conteúdo de simulado instalado. Importe um pacote de conteúdo em Configurações." Os pacotes ficam em `%APPDATA%\TreinoTalTech\conteudo\<id>\`, não são afetados pelas atualizações do app e podem ser removidos na mesma tela. Importar um pacote com um `id` já instalado troca a versão.

Um pacote é um `.zip` com `manifest.json` na raiz (ou dentro de uma única pasta de topo):

```json
{
  "id": "meus-simulados",
  "name": "Meus simulados",
  "version": "1.0",
  "type": "simulados",
  "description": "Texto opcional"
}
```

| Campo | Regras |
|---|---|
| `id` | Obrigatório. 2 a 48 caracteres: letras minúsculas, números, `-` ou `_`. Vira o nome da pasta. |
| `name` | Obrigatório, até 100 caracteres. |
| `version` | Obrigatório, até 30 caracteres. |
| `type` | Obrigatório: `simulados` (simulados TOEFL), `gre` (prática GRE) ou `arquivos` (seus próprios arquivos). |
| `description` | Opcional, até 2000 caracteres. |

Estrutura de pastas por tipo:

```
simulados                            arquivos (seus próprios arquivos)
├── manifest.json                    ├── manifest.json
├── ets_tests.json                   └── quaisquer pastas/arquivos
├── audio/<id do teste>/<clipe>.ogg      (PDF, áudio, vídeo, imagens, textos)
└── rubrics.json        (opcional)
```

- `gre`: `gre_tests.json` com itens Verbal/Quant e forms opcionais. Veja [docs/gre-content-packs.md](docs/gre-content-packs.md).
- `simulados`: o `ets_tests.json` contém `{"tests": [{"id": "t1", "title": "...", "reading": [...], "listening": [...], "writing": {...}, "speaking": {...}}]}` no formato do app (id do teste: letras minúsculas e números). Os clipes de áudio são referenciados pelo nome e lidos de `audio/<id do teste>/`. O `rubrics.json` é opcional e é usado pela avaliação por IA (também opcional).
- `gre`: o `gre_tests.json` traz itens Verbal/Quant originais e forms cronometrados opcionais. Veja [docs/gre-content-packs.md](docs/gre-content-packs.md).
- `arquivos`: o app lista os arquivos ("Ver arquivos") e abre cada um no programa padrão do Windows. Executáveis e scripts nunca são abertos.
- Limites: 4 GB descompactado. Caminhos absolutos, `..`, links simbólicos e nomes repetidos são recusados.

### Atualizações

Configurações > Atualizações > "Procurar atualizações" consulta as versões publicadas deste repositório. Se houver uma mais nova, "Baixar e instalar" baixa, confere o SHA-256 (quando a versão publica um), troca os arquivos do programa e reinicia. A pasta de progresso nunca é tocada. A procura automática diária pode ser desligada.

## Compilando a partir do código-fonte

**Pré-requisito**: Go 1.27.3 ou mais recente

**Compilação cruzada para Windows a partir do Linux/macOS**:
```bash
cd src
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -ldflags="-H windowsgui -s -w" -o ../TreinoTalTech.exe
```

Ou use o Makefile:
```bash
make build
```

O arquivo `src/rsrc_windows_amd64.syso` contém os recursos do Windows já compilados (ícone, manifesto e informações de versão) e faz parte do repositório. Para gerá-lo de novo depois de editar `src/winres/winres.json`, instale o [go-winres](https://github.com/tc-hib/go-winres) (`go install github.com/tc-hib/go-winres@latest`) e rode `make winres`.

## Rodando os testes

**Testes em Go** (armazenamento e migrações):
```bash
cd src
go test -v
```

**Testes de interface** (precisam de Node.js, puppeteer-core e Chrome):
```bash
cd src
node ui_test.js
```

## Estrutura do projeto

```
.
├── src/
│   ├── main.go                   # Ponto de entrada do app, configuração do WebView2
│   ├── storage.go                # Armazenamento do progresso e migrações de formato
│   ├── storage_test.go           # Testes unitários do armazenamento
│   ├── dialogs_windows.go        # Diálogos de arquivo nativos do Windows
│   ├── index.html                # Interface de página única embutida
│   ├── data.json                 # Vocabulário, questões e temas
│   ├── ui_test.js                # Testes de interface headless (Puppeteer)
│   ├── rsrc_windows_amd64.syso   # Recursos do Windows compilados
│   ├── go.mod / go.sum           # Dependências do Go
│   └── winres/                   # Configuração de recursos do Windows e ícone
├── tools/
│   ├── audit_shots.js            # Capturas de tela para auditoria visual
│   ├── sets_shots.js             # Capturas de tela dos conjuntos
│   ├── name_shots.js             # Capturas da barra superior em inglês e português
│   ├── readme_shots.js           # Capturas do README (inglês e português)
│   └── hero.js                   # Monta a imagem de destaque do README
├── docs/images/                  # Imagens do README (versões em português em docs/images/pt/)
├── icon/                         # Arquivos do ícone do app
├── build_data.py                 # Script que gera o data.json
├── Makefile                      # Automação do build
├── LICENSE                       # Licença MIT
├── README.md                     # Versão em inglês
└── README.pt-BR.md               # Este arquivo
```

## Notas técnicas

- **Go puro**: feito com [go-webview2](https://github.com/jchv/go-webview2), sem cgo
- **Compilação cruzada**: desenvolvido no Linux e compilado para Windows com `GOOS=windows`
- **Interface embutida**: HTML/CSS/JS vão dentro do binário Go na compilação
- **Armazenamento local**: o progresso fica em `%APPDATA%\TreinoTalTech\progresso.json`
- **Migrações de formato**: atualizações automáticas e compatíveis, com backups `.bak`
- **Ciente de DPI**: o tamanho da janela se adapta à escala de exibição do Windows
- **Web Speech API**: pronúncia pela síntese de voz do navegador
- **Executável único**: nenhuma dependência além do runtime do WebView2

## Conteúdo e créditos

O conteúdo de prática do app foi criado especificamente para a preparação para o GRE e o TOEFL:

- **Vocabulário do GRE**: a lista de 60 palavras, as definições e as frases de exemplo são itens originais, criados para este app
- **Text Completion e Sentence Equivalence**: frases de prática originais, pensadas para fixar o vocabulário
- **GRE Quantitative / Verbal**: questões originais nos tipos do GRE General atual (TC com várias lacunas, RC, MA, DI, NE com fração)
- **Sessão de hoje (Quant)**: um botão segue o plano do dia (Aprender → Treino com timer leve), lembra onde você parou e revisa os erros no fim
- **Redações Issue do GRE**: prompts legados podem citar o pool publicado; a prática cronometrada também inclui temas originais
- **Writing e Speaking do TOEFL**: tarefas e enunciados originais
- **Rubricas**: resumos baseados nos guias oficiais de pontuação da ETS
- **Simulados**: nenhum conteúdo de simulado vem neste repositório nem nas versões publicadas; a aba Simulados usa só pacotes de conteúdo que você mesmo importa (veja [Pacotes de conteúdo](#pacotes-de-conteúdo))

**Aviso**: este aplicativo não tem vínculo com a Educational Testing Service (ETS) nem com a Tallinn University of Technology (TalTech), e não é endossado nem patrocinado por elas. GRE e TOEFL são marcas registradas da ETS.

## Autor

**Renato Souza**  
Engenheiro de Computação e Desenvolvedor Full-Stack

- GitHub: [@RenatoSouzaAN](https://github.com/RenatoSouzaAN)
- Site: [renatosouza.dev](https://renatosouza.dev)

Criado como parte da minha candidatura ao MSc em Computer Science and AI da TalTech.

## Licença

Licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

Copyright (c) 2026 Renato Souza
