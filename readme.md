# ⚡ Aula de Programação | da ByteClass para o Aluno

O painel de ensino da ByteClass: 7 módulos e 70 aulas, com teoria, desafio e prática guiada, e um catálogo de 59 projetos.

**▶ [Abrir o painel no ar](https://douglasabnovato.github.io/aula-de-programacao/)**

## Experimente em 30 segundos
1. Abra o painel no ar.
2. Na busca, digite **Promises**.
3. Abra a **Aula 5: Assincronicidade e Promises**. O link direto é [`#aula-5`](https://douglasabnovato.github.io/aula-de-programacao/#aula-5).

## Telas

| | Celular (360 px) | Computador (1440 px) |
|---|---|---|
| **Painel** | <img src="docs/telas/painel-celular.jpg" width="180" alt="Painel no celular: o menu e o cartão de boas-vindas da ByteClass"> | <img src="docs/telas/painel-computador.jpg" width="480" alt="Painel no computador: a barra lateral com a busca e os módulos, e o cartão de boas-vindas"> |
| **Aula** | <img src="docs/telas/aula-celular.jpg" width="180" alt="Aula 5 no celular: o título e o desafio da central de entregas"> | <img src="docs/telas/aula-computador.jpg" width="480" alt="Aula 5 no computador: a lista de aulas do Módulo 1 ao lado do desafio, da explicação e dos links de leitura"> |

As telas são de 24/11/2026, do build da `developer/sprint-2026-11-26`.

> **Estado em 09/12/2026:** Publicado no GitHub Pages. Verificação: `node scripts/verificar-conteudo.mjs`, `npm ci`, `npx playwright install chromium` e `npm test`. O conteúdo das aulas não foi revisado uma a uma. Critérios em [docs/MVP.md](docs/MVP.md).

## Estado e próximos passos (ciclo de 16/11/2026, conferido em 09/12/2026)

**Estado:** Estudo (N1), 9 de 10 critérios aplicáveis atendidos; **Finalizado: não**, desde 25/12/2026. O critério 9 está Parcial por um alerta sem decisão e pelos vídeos de apoio a validar (#21), os dois com o responsável. Em 25/12/2026 há 9 alertas do Dependabot. O nº 9 (`vite`, crítico, de 16/12/2026) ainda está sem decisão. Os outros 8 (todos do `vite` no `package.json` de uma atividade de aula, que não é instalada nem publicada) estão aceitos na [ADR-0001](docs/adr/0001-aceitar-alertas-de-desenvolvimento.md), por ordem do responsável em 16/11/2026 (#37). A `main` exige PR e o job `verificar` do CI verde. Detalhes em [`docs/MVP.md`](docs/MVP.md).

**No ar:** [douglasabnovato.github.io/aula-de-programacao](https://douglasabnovato.github.io/aula-de-programacao/) (HTTP 200 em 09/12/2026, igual à `main`).

**O que foi feito neste ciclo** (PR #35 para a `developer/sprint-2026-11-19`; na `main` desde 19/11/2026, PR #42)
- Axe (WCAG A e AA) dentro do teste do navegador: painel, busca, aula real e tela de erro. Ele achou e o ciclo corrigiu o nome dos botões de módulo, que não batia com o texto visível.
- Link direto para cada aula: `#aula-5` abre a Aula 5 (#22).
- Apagar a busca devolve os módulos ao estado de antes (#27).
- Passo a passo da publicação em [`docs/DEPLOY.md`](docs/DEPLOY.md).

**Ciclos anteriores:** teste de ponta a ponta com a aula real (PR #32) e imagens abaixo de 500 KB (PR #28), na `main` desde 16/11/2026 (PR #30).

**Próximos passos**
- Alertas do `vite` na atividade de aula: aceitos na ADR-0001 (#37, fechada em 17/11/2026); migrar a atividade para o `vite` 6 fica para uma revisão da aula 1.
- #33 Ligar os alertas do Dependabot (ligados pelo responsável em 16/11/2026; falta fechar a issue).
- #21 Validar os vídeos de apoio (responsável).
- #17 Validar com uma pessoa de fora (validação de produto, responsável).
- #34 Rodar o axe em todas as aulas publicadas (feito em 18/11/2026, no PR da `feature/2026-11-18` para a `developer/sprint-2026-11-19`: 70 aulas, 0 violações; na `main` desde 19/11/2026, PR #42).
- #43 Conferir as aulas no celular (375 px) sem rolagem horizontal: feito na sprint (PR #50); falta chegar à `main`.
- #18 Marcar aula como concluída e continuar de onde parou.
- #24 peso da mídia (#19 fechada em 18/11/2026); #25 e #26 decisões do responsável sobre banners e histórico.

**Onde está a documentação**
- Estado dos critérios: [`docs/MVP.md`](docs/MVP.md)
- Plano do ciclo: [`docs/PLANO-DE-ACAO.md`](docs/PLANO-DE-ACAO.md)
- Publicação: [`docs/DEPLOY.md`](docs/DEPLOY.md)

## 📖 Descrição do Projeto

O **Aula de Programação** é o painel de ensino da **ByteClass** (ecossistema learnTECH). Reúne, num só lugar, as duas metades da jornada do aluno: a **grade curricular** — teoria e prática guiada, módulo a módulo — e o **catálogo de projetos** — 59 projetos práticos organizados por tecnologia, para o aluno ver código de verdade funcionando.

## 🎯 Objetivo

Entregar ao aluno um conteúdo ordenado e uma referência viva de projetos, unindo teoria, prática, autonomia de estudo e mentoria direta — sem que ele precise sair do painel para achar exemplo.

🔗 **Em produção:** [douglasabnovato.github.io/aula-de-programacao](https://douglasabnovato.github.io/aula-de-programacao/)

---

## 📊 O que tem dentro

| | |
| --- | --- |
| Módulos da grade | 7 |
| Aulas na grade | 70 |
| **Aulas publicadas** | **70** — as 10 de cada um dos 7 módulos |
| Atividades | 210 — três por aula (módulos 1 e 2 com demonstração ao vivo) |
| **Projetos no catálogo** | **59**, em 8 tecnologias |
| Trilha experimental | 6 vídeos (Playlist 1 — Hack Dev) |

---

## 🧭 Como o painel se organiza

O painel é uma aplicação de página única: um `index.html` com todas as telas, e uma função que apaga todas antes de acender a certa.

| Tela | O que mostra |
| --- | --- |
| Home | apresentação e barra de progresso da grade |
| 🎬 Aula Experimental | playlists de vídeo e player |
| **📁 Projetos** | **o catálogo, carregado de `projetos/`** |
| Módulos 1 a 7 | as aulas, carregadas no frame |
| Em Construção | aviso das aulas ainda não escritas |

### O rastro de navegação

Quando o aluno abre um projeto, aparece um rastro no topo: **Projetos › *nome do projeto***.

Esse rastro vive **no painel, fora do iframe** — e isso é de propósito. O projeto aberto é uma página independente, com navegação própria; cada clique dentro dele empilha entrada no histórico do topo, o que torna o botão Voltar do navegador imprevisível. Com o rastro do lado de fora, o caminho de volta não depende do histórico: é um botão que está sempre ali.

---

## 🗂️ O catálogo de projetos

Fica em `projetos/`, com fonte única em `projetos/projects.json`.

### As 8 tecnologias

| Tecnologia | Projetos |
| --- | ---: |
| HTML & CSS | 18 |
| JavaScript & DOM | 15 |
| Jogos | 7 |
| Lógica & Algoritmos | 5 |
| Landing Pages | 5 |
| APIs & Dados | 3 |
| Formulários | 3 |
| Multimídia | 3 |

> A taxonomia anterior tinha **24 categorias para 59 projetos, 14 delas com um item só** — e misturava tecnologia com origem ("Bootcamp", "Desafio", "Estudos"). O eixo agora é só tecnologia, que é o que o aluno procura quando quer ver um exemplo de uma coisa específica.

### Os ícones

Cada tecnologia tem **um ícone, desenhado em SVG dentro do `catalog.js`**.

Antes eram 56 ícones diferentes vindos do Font Awesome por CDN. Dois problemas: com a rede fora, os 59 cards viravam retângulos vazios, porque o ícone era o único elemento visual do card; e 56 ícones distintos em 59 projetos não classificam nada — o aluno nunca aprende que "carteira = finanças" se a carteira aparece uma vez. Agora o ícone repete por tecnologia, então ele ensina a taxonomia junto com a cor, e o catálogo não depende mais de rede externa.

### Adicionando um projeto

```json
{
  "id": 60,
  "slug": "nome-da-pasta",
  "title": "Nome de Exibição",
  "description": "Uma frase sobre o que o projeto pratica.",
  "category": "JavaScript & DOM",
  "path": "./projects/nome-da-pasta/index.html",
  "featured": false,
  "image": "./assets/thumbnails/nome.jpg"
}
```

| Campo | Regra |
| --- | --- |
| `slug` | minúsculas e hífen, batendo com o nome real da pasta em `projetos/projects/` |
| `category` | uma das 8 acima, escrita exatamente igual — o filtro e o ícone dependem disso |
| `path` | sempre `./projects/<slug>/index.html` |
| `featured` | `true` dá borda destacada e card maior; exige `image` |
| `image` | opcional; sem ela o card mostra só o ícone da tecnologia |

O catálogo e a página de entrada de cada projeto seguem a WCAG em contraste, idioma, texto de imagem, nome de campo e de quadro, e rolagem pelo teclado (`tests/catalogo-projetos.spec.mjs`); as páginas de dentro dos projetos ficam como registro de estudo: não são ajustadas uma a uma, e só mudam de cor as que usam a mesma folha de estilo da entrada (classic-sites e developer).

---

### Aulas publicadas por módulo

| Módulo | Aulas |
| --- | --- |
| 1 · Fundamentos | 1 a 10 |
| 2 · Frontend Moderno | 11 a 20 |
| 3 · Backend e Banco de Dados | 21 a 30 |
| 4 · Fullstack, DevOps e Projeto Final | 31 a 40 |
| 5 · Produto, UX e Agilidade | 41 a 50 |
| 6 · Soft Skills, Carreira e IE | 51 a 60 |
| 7 · Avançado | 61 a 70 |

### Anatomia de um tema

Cada aula tem três temas (cards). Todo card segue a mesma ordem — **desafio → conteúdo → processo**:

1. **🎯 Desafio** — logo abaixo do título: uma situação concreta (empresa ou produto fictício) que termina numa pergunta. O aluno lê o problema antes da teoria.
2. **Conteúdo** — introdução curta e quatro links de documentação oficial ou fonte primária (MDN, nodejs.org, docs.docker.com, postgresql.org, OWASP, Scrum Guide, NN/g, CNVC, gov.br etc.).
3. **🎥 Vídeos de apoio** — um ou dois vídeos do YouTube por tema, com canal e duração. Cada ID foi conferido (oEmbed) antes de entrar; vídeos em inglês vêm marcados.
4. **Prática guiada** — acordeão com 10 passos enumerados; o último é sempre *Validação e Testes*.

### Atividades

Cada aula tem `atividades/atividade-1..3.html`, uma por tema:

| Módulos | Formato da atividade |
| --- | --- |
| 1 e 2 (frontend) | aplicação funcionando numa **demonstração ao vivo** (iframe) + o código-fonte + "o que observar" |
| 3, 4 e 7 (backend, devops, arquitetura) | código de referência completo + como rodar + o que observar |
| 5 e 6 (produto, UX, soft skills) | modelo preenchido (canvas, roteiro, quadro, plano) |

## 🧠 Estratégia pedagógica

1. **Desafio primeiro** — cada tema abre com um problema real a resolver; o conteúdo e a prática vêm depois, como caminho até a resposta.
2. **Granularidade por blocos** — cada aula é dividida em blocos temáticos, com vídeo de apoio focado no assunto.
3. **Prática ativa em 10 passos** — cada bloco teórico vem com roteiro passo a passo, da configuração do ambiente ao build.
4. **Exemplo à mão** — o catálogo de projetos fica a um clique da aula, filtrável pela tecnologia do módulo.
5. **Validação humana** — o aluno conclui as etapas e busca validação técnica com o instrutor.
6. **Tratamento de expectativa** — se uma aula nova entrar na grade antes de estar escrita, ela aparece com tela de aviso (`status: "construcao"`), não escondida.

A metodologia e o template de roteiro estão em [`docs/roteiro-de-aula.md`](./docs/roteiro-de-aula.md). O plano de conteúdos por nível está em [`docs/plano-de-conteudos.md`](./docs/plano-de-conteudos.md).

---

## 💻 Tecnologias

- **HTML5 semântico**, **CSS3** com variáveis nativas, **JavaScript ES6+**
- Sem framework, sem build step
- **Inter** via Google Fonts (o painel declarava a fonte e não a carregava; agora carrega)
- Fonte de dados estática: `cursos.js` (grade) e `projetos/projects.json` (catálogo)

### Como rodar

Projeto estático. Como o painel carrega aulas e catálogo por iframe, e o catálogo usa `fetch`, sirva por HTTP:

```bash
npm ci
npx http-server . -p 4173 -a 127.0.0.1 -s     # http://127.0.0.1:4173
# ou
python -m http.server 3000 --bind 127.0.0.1  # http://127.0.0.1:3000
```

Pare o servidor com Ctrl+C antes do `npm test`, que usa a porta 4173.

Abrir uma aula direto pelo endereço: `#aula-N` (por exemplo, `#aula-5`).

---

## 🗂️ Como a grade funciona

`cursos.js` é a fonte única. Cada aula é um objeto:

```js
{
  numero: 2,
  titulo: "Card de Perfil, HTML Semântico e Box Model",
  pasta: "modulo-1-fundamentos/aula-2-card-perfil-html",
  status: "disponivel"   // "disponivel" | "construcao"
}
```

### A regra do `status`

| Valor | O que significa | O que o painel faz |
| --- | --- | --- |
| `disponivel` | a pasta tem `index.html` preenchido | carrega a aula no iframe |
| `construcao` | os arquivos existem, mas estão vazios | exibe a tela "Aula em Construção" |

**O `status` precisa refletir o disco.** Uma aula marcada `disponivel` com `index.html` vazio entrega tela em branco ao aluno. Hoje as 70 aulas estão `disponivel` e todas têm conteúdo.

### Publicar uma aula

1. Escrever o `index.html`, o `readme.md` e as 3 atividades na pasta que já existe
2. Trocar o `status` para `"disponivel"` em `cursos.js`
3. O painel e o contador da home se atualizam sozinhos

---

## 📁 Estrutura do repositório

```text
aula-de-programacao/
├── index.html                    o painel (HTML + CSS + JS)
├── cursos.js                     a grade curricular
├── assets/                       banners, thumbnails, favicons, aula.css
├── aula-experimental/            a trilha de vídeos
├── docs/
│   ├── plano-de-conteudos.md
│   └── roteiro-de-aula.md
├── modulo-1-fundamentos/ … modulo-7-avancado/
└── projetos/                     o catálogo
    ├── index.html
    ├── catalog.js                filtros, busca, grade e os 8 ícones
    ├── style.css
    ├── projects.json             fonte única dos 59 projetos
    ├── assets/thumbnails/        as 6 imagens de card
    ├── public/                   favicons
    └── projects/                 os 59 projetos, um por pasta
```

---

## 🗺️ Próximos passos

- [ ] Revisar os vídeos escolhidos (curadoria feita por busca + conferência de ID; o instrutor valida o conteúdo)
- [ ] Temas com um vídeo só (28-3 e 53-3): procurar um segundo vídeo em português
- [ ] Mídia de `projetos/projects/`: as imagens já estão abaixo de 500 KB (09/11/2026); faltam 2 GIFs (#24) e o áudio e vídeo de `classic-sites` e `devcast-player` (cerca de 190 MB)
- [ ] Banners de `assets/banners/` não são usados pelo site: decidir o destino (#25)
- [ ] Decidir o destino do repositório `escola-de-programacao`, de onde o catálogo veio: arquivar, redirecionar ou apagar

### Feito nesta rodada

- [x] 49 aulas escritas (4–10, 14–20, 24–30, 34–40, 44–50, 54–60, 64–70) e a grade inteira em `disponivel`
- [x] Bloco 🎯 Desafio no topo dos 210 temas
- [x] Vídeos de apoio no lugar dos blocos "Curadoria de vídeo pendente"
- [x] Caminho dos assets corrigido nas aulas 11–13 (`../../../assets/` → `../../assets/`)
- [x] readme e atividades das aulas 11–13
- [x] Links do GitHub nos readmes das aulas: `/tree/main/…html` → `/blob/main/…html`
- [x] Fim dos arquivos de 0 byte nas pastas de aula

---

@douglasabnovato — Desenvolvedor Fullstack
