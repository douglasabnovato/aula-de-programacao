# Histórico

Seções que estavam no README até 25/12/2026, como foram escritas. O estado de hoje está em [MVP.md](MVP.md).

> **Estado em 09/12/2026:** Publicado no GitHub Pages. Verificação: `node scripts/verificar-conteudo.mjs`, `npm ci`, `npx playwright install chromium` e `npm test`. O conteúdo das aulas não foi revisado uma a uma. Critérios em [docs/MVP.md](MVP.md).

## Estado e próximos passos (ciclo de 16/11/2026, conferido em 09/12/2026)

**Estado:** Estudo (N1), 9 de 10 critérios aplicáveis atendidos; **Finalizado: não**, desde 25/12/2026. O critério 9 está Parcial por um alerta sem decisão e pelos vídeos de apoio a validar (#21), os dois com o responsável. Em 25/12/2026 há 9 alertas do Dependabot. O nº 9 (`vite`, crítico, de 16/12/2026) ainda está sem decisão. Os outros 8 (todos do `vite` no `package.json` de uma atividade de aula, que não é instalada nem publicada) estão aceitos na [ADR-0001](adr/0001-aceitar-alertas-de-desenvolvimento.md), por ordem do responsável em 16/11/2026 (#37). A `main` exige PR e o job `verificar` do CI verde. Detalhes em [`docs/MVP.md`](MVP.md).

**No ar:** [douglasabnovato.github.io/aula-de-programacao](https://douglasabnovato.github.io/aula-de-programacao/) (HTTP 200 em 09/12/2026, igual à `main`).

**O que foi feito neste ciclo** (PR #35 para a `developer/sprint-2026-11-19`; na `main` desde 19/11/2026, PR #42)
- Axe (WCAG A e AA) dentro do teste do navegador: painel, busca, aula real e tela de erro. Ele achou e o ciclo corrigiu o nome dos botões de módulo, que não batia com o texto visível.
- Link direto para cada aula: `#aula-5` abre a Aula 5 (#22).
- Apagar a busca devolve os módulos ao estado de antes (#27).
- Passo a passo da publicação em [`docs/DEPLOY.md`](DEPLOY.md).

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
- Estado dos critérios: [`docs/MVP.md`](MVP.md)
- Plano do ciclo: [`docs/PLANO-DE-ACAO.md`](PLANO-DE-ACAO.md)
- Publicação: [`docs/DEPLOY.md`](DEPLOY.md)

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

