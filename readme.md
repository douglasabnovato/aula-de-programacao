# ⚡ Aula de Programação | da ByteClass para o Aluno

O painel de ensino da ByteClass: 7 módulos e 70 aulas, com teoria, desafio e prática guiada, e um catálogo de 59 projetos.

**▶ [Abrir o painel no ar](https://douglasabnovato.github.io/aula-de-programacao/)**

## Experimente em 30 segundos
1. Abra o painel no ar.
2. Na busca, digite **Promises**.
3. Abra a **Aula 5: Assincronicidade e Promises**. O link direto é [`#aula-5`](https://douglasabnovato.github.io/aula-de-programacao/#aula-5).

## Telas

| | Celular (375 px) | Computador (1366 px) |
|---|---|---|
| **Painel** | <img src="docs/telas/painel-celular-2026-12-26.jpg" width="180" alt="Painel no celular: o menu e o cartão de boas-vindas da ByteClass"> | <img src="docs/telas/painel-computador-2026-12-26.jpg" width="480" alt="Painel no computador: a barra lateral com a busca e os módulos, e o cartão de boas-vindas"> |
| **Aula** | <img src="docs/telas/aula-celular-2026-12-26.jpg" width="180" alt="Aula 5 no celular: o título e o desafio da central de entregas"> | <img src="docs/telas/aula-computador-2026-12-26.jpg" width="480" alt="Aula 5 no computador: a lista de aulas do Módulo 1 ao lado do desafio, da explicação e dos links de leitura"> |

As telas são do site no ar em 26/12/2026.

## O que tem dentro

| | |
|---|---|
| Aulas | 70, em 7 módulos: Fundamentos, Frontend, Backend, Fullstack e DevOps, Produto e UX, Soft Skills e Avançado |
| Atividades | 210, três por aula |
| Projetos de exemplo | 59, em 8 tecnologias, com busca e filtro |
| Trilha em vídeo | 6 vídeos para preparar o computador |

Cada tema começa por um **desafio**, segue com a explicação e os links de leitura e termina numa **prática de 10 passos**, em que o último é testar.

O conteúdo das aulas ainda não foi revisado uma a uma, e os vídeos de apoio esperam a conferência do autor ([#21](https://github.com/douglasabnovato/aula-de-programacao/issues/21)).

## Como rodar

Você precisa do Git e do Node 22. O repositório tem cerca de 330 MB.

```bash
git clone https://github.com/douglasabnovato/aula-de-programacao.git
cd aula-de-programacao
npm ci
npx http-server . -p 4173 -a 127.0.0.1 -s
```

Abra http://127.0.0.1:4173. Para parar, use Ctrl+C.

## Como testar

Pare o servidor antes: o teste usa a mesma porta. O segundo comando baixa o Chromium e só é preciso uma vez.

```bash
node scripts/verificar-conteudo.mjs
npx playwright install chromium
npm test
```

## Tecnologias

HTML, CSS e JavaScript, sem framework e sem etapa de build. Os testes usam Playwright e axe, no [CI](https://github.com/douglasabnovato/aula-de-programacao/actions/workflows/ci.yml). O site fica no GitHub Pages.

## Próximos passos

- [#18](https://github.com/douglasabnovato/aula-de-programacao/issues/18) Marcar a aula como concluída e continuar de onde parou.
- [#24](https://github.com/douglasabnovato/aula-de-programacao/issues/24) Trocar os GIFs pesados por vídeo.
- [#17](https://github.com/douglasabnovato/aula-de-programacao/issues/17) Validar com uma pessoa de fora.

## Documentação

| Documento | O que tem |
|---|---|
| [Guia de conteúdo](docs/GUIA-DE-CONTEUDO.md) | Como o painel funciona e como publicar uma aula ou um projeto |
| [Roteiro de aula](docs/roteiro-de-aula.md) | A metodologia e o modelo de roteiro |
| [Plano de conteúdos](docs/plano-de-conteudos.md) | Os temas, por nível |
| [MVP](docs/MVP.md) | Os critérios do projeto, com a prova de cada um |
| [Publicação](docs/DEPLOY.md) | Como o site vai ao ar |
| [Histórico](docs/HISTORICO.md) | O que já foi feito |

---

Feito por [@douglasabnovato](https://github.com/douglasabnovato).
