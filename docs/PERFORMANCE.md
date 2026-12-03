# Validação local e desempenho

Medições realizadas em 02/12/2026 na cópia local. O gate final de desempenho permanece pendente: não houve teste em Android, iPhone ou navegadores embutidos físicos, nem demonstração da folga de 30% exigida no greybox. Assets finais não foram liberados.

## Ambiente e método

- Windows, Chrome instalado 158.0.8127.37 controlado pelo Playwright 1.65.2 em headless, viewport 1440×900.
- Renderizador observado no canvas: ANGLE, Intel UHD Graphics 630, Direct3D11. Trata-se da GPU do computador disponível, sem SwiftShader. A consulta CDP também lista GeForce MX150, mas o canvas efetivamente reportou Intel.
- Tier inicial 2 e DPR 1 em todas as amostras. Testes mobile são emulação 390×844 e 360×800 nessa mesma GPU; não são aparelhos móveis.
- `scripts/measure-experience.mjs` avança o progresso em cada RAF durante 2,5 s por cena, descarta os primeiros 250 ms e calcula média/p95 dos intervalos. São aproximadamente 120–136 amostras úteis por cena. CPU 4× usa `Emulation.setCPUThrottlingRate`.
- FPS na tabela representa a cadência de RAF durante a atualização da experiência. Não é uma medida do tempo GPU nem um percentil de usuários reais. O renderizador funciona sob demanda e para sem alterações; pausas intencionais não são contadas como queda de FPS.

## Quadros por cena

| Cena | FPS local | p95 local | FPS CPU 4× | p95 CPU 4× |
| --- | ---: | ---: | ---: | ---: |
| 1 — Dispositivo | 60,09 | 16,8 ms | 53,03 | 33,4 ms |
| 2 — Integração | 60,09 | 16,8 ms | 53,91 | 33,3 ms |
| 3 — Conexão | 60,10 | 16,8 ms | 54,39 | 33,3 ms |
| 4 — Território | 60,09 | 16,7 ms | 57,88 | 16,7 ms |
| 5 — Planeta | 60,10 | 16,7 ms | 55,68 | 33,3 ms |
| 6 — Marca | 60,10 | 16,8 ms | 53,03 | 33,3 ms |

A amostra normal fica próxima ao limite de atualização de 60 Hz. Sob CPU 4×, a cadência cai e alguns p95 chegam a aproximadamente 33 ms. Isso não comprova a meta com folga do prompt. Tempos de chamada de renderização em JavaScript ficaram em média aproximadamente 0,42–0,66 ms no teste normal e 2,26–3,20 ms com CPU 4×; essas medidas não incluem todo o trabalho assíncrono da GPU.

Evidências: `docs/perf/experience-cpu-1.json` e `docs/perf/experience-cpu-4.json`, com identificação de hardware, navegador e dados por cena. A captura de trace CDP é opcional com `PERF_TRACE=true`; não foi habilitada nesta rodada devido ao espaço de disco disponível. O script grava trace diretamente em gzip, sem arquivo JSON bruto intermediário.

## Complexidade e transferência

Na primeira variante de modelos, Chrome, Firefox e WebKit carregaram os arquivos pelo IP interno. No Chrome, a versão procedural funcionou sem buscar os modelos, inclusive quando a carga dos arquivos foi interrompida no teste.

Na nova prévia com o SUV e a Terra noturna, os três GLB comprimidos, o atlas de ruas e a textura de 24.512 bytes somam 80.909 bytes. O pacote diferido ficou em cerca de 220 KiB gzip. No Chrome, o SUV usou 18 draw calls e 6.416 triângulos, o mapa 8 draw calls e 2.464 triângulos, e o globo 3 draw calls e 8.320 triângulos nos quadros comparados em desktop e mobile emulado. Os testes de ciclo de vida, pulso e movimento reduzido passaram nos dois formatos.

Nos onze pontos de progresso capturados em desktop, 390×844 e 360×800, o maior valor observado foi 28 draw calls e 11.236 triângulos. O contador registrou três texturas. Esses valores estão abaixo dos tetos geométricos do protótipo, mas a quantidade de texturas não mede bytes de VRAM; memória GPU em MB não foi quantificada.

`npm run build` gera `docs/budgets.json` com bytes dos chunks gzip e assets. Esse arquivo registra os números atuais do build; não é uma medição de rede 4G ou Core Web Vitals de campo. LCP, INP e CLS no percentil 75 de visitantes ainda não existem nesta prévia local.

Os valores do build atual ficam em `docs/budgets.json`. O módulo Three.js produz aviso genérico do Vite por exceder 500 kB sem compressão, mas seu gzip e o conjunto diferido ficam dentro do orçamento de 280 KiB. As tabelas de hardware e Lighthouse são da rodada anterior ao ajuste do mapa. A revisão seguinte confirmou que o pulso funciona com o mapa parado e cessa ao sair da cena, pausar ou ativar movimento reduzido em desktop e mobile emulado.

## Navegadores, acessibilidade e comportamento

| Ambiente | Resultado |
| --- | --- |
| Chrome / Chromium, 1440×900 | Casos de páginas/axe, timeline, scroll reverso, teclado, tier 0, movimento reduzido, ausência e perda de WebGL, sem JS e formulário passaram. |
| Chrome, emulação 390×844 | Mesma cobertura passou; onze capturas em WebGL. |
| Chrome, emulação 360×800 | Mesma cobertura passou; onze pontos de timeline validados sem capturas adicionais. |
| Firefox, 1280×720 | Dez casos aprovados, incluindo WebGL, onze pontos reversíveis, scroll real, nove rotas/axe, fallbacks, teclado, sem JavaScript e formulário. |
| WebKit, 1440×900 | Dez casos cobertos: nove aprovados na rodada e teclado aprovado após correção do skiplink. WebGL e os onze pontos reversíveis também passaram. |

O primeiro lote Chrome teve 26 casos aprovados, um caso de captura não executado em 360 px e três falhas de fixture do webhook. A fixture esperava `data-endpoint=""`, mas Astro serializa o atributo vazio sem aspas. Após corrigir a injeção do endpoint de teste, os seis casos de timeline e webhook nos três formatos passaram; o caso antes ignorado em 360 px também foi executado. Assim, os 30 casos distintos têm evidência aprovada, considerando lote inicial e repetição direcionada. Não houve mudança de expectativa para ocultar defeito.

Firefox aprovou dez casos em uma rodada. WebKit aprovou nove e revelou um defeito de navegação: Tab pulava o skiplink e focava o formulário. A experiência isolada mostrou que `tabindex="0"` explícito no skiplink resolve a política de foco desse motor. Após corrigir o HTML da aplicação, o caso original foi repetido sem mudar sua expectativa e passou. Os 50 casos de `site.spec.ts` têm cobertura aprovada por rodadas e repetições direcionadas; não se trata de uma única execução integral sem falhas históricas.

Depois do ajuste de layout mobile, os testes de timeline em 390×844 e 360×800 foram repetidos. Confirmaram onze pontos em WebGL, reversão, ausência de overflow horizontal e dimensões reais de cada capítulo de pelo menos 44×44 px. As capturas mobile foram renovadas após o ajuste.

As nove rotas foram examinadas com axe nos três formatos Chrome. Nenhuma violação séria ou crítica foi detectada nos critérios WCAG A/AA cobertos. Isso não substitui revisão humana, leitor de tela ou validação completa de WCAG/ABNT. O teste de formulário envia JSON apenas a uma rota interceptada de teste, com dados fictícios. O caso sem configuração confirma a mensagem de que nenhum dado foi enviado.

## Revisão visual

Dois testes adicionais de ciclo de vida passaram no Chrome: hash de capítulo e troca do pôster ao redimensionar com progresso fixo; navegação de ida/volta e troca dinâmica de movimento reduzido. A revisão final também inspecionou a sequência completa dos onze pontos em folhas de contato desktop e mobile. Os pôsteres exportados foram inspecionados separadamente para confirmar ausência de texto da interface.

As 22 capturas ficam em `docs/screenshots/chromium/` e `docs/screenshots/mobile/`, de `progress-00.png` até `progress-10.png`. Foram inspecionados visualmente os pontos 0,0, 0,4 e 0,7 de ambos os formatos, além da primeira captura mobile após a correção dos alvos de toque. Texto legível, objeto sem cobrir o texto e composição vertical mobile verificados. Os modelos e mapa são estudos provisórios, não a apresentação final de produto. A transição em 0,7 ainda mostra mapa e esfera coexistindo; corresponde ao crossfade do protótipo.

## Limites externos encontrados

- O navegador Chromium 1255 esperado pelo pacote não estava no cache. A QA principal usou `PLAYWRIGHT_CHANNEL=chrome`, sem alterar o código da aplicação. Firefox/WebKit existentes no cache não exigem novos downloads.
- A máquina ficou com aproximadamente 20–23 MB livres em C:, e o primeiro lote final encontrou `ENOSPC` ao escrever um artefato de falha de fixture. A repetição usou reporter de texto e `PLAYWRIGHT_COMPACT=true` para reduzir escrita.
- Uma tentativa de remover somente `test-results/` e `playwright-report/`, pastas geradas e ignoradas no workspace, foi rejeitada pela revisão automática de execução com `blocked by policy`, sem motivo adicional. A exclusão não ocorreu e não foi contornada.
- Traces pesados, novos downloads e medições físicas foram evitados após essa limitação. Não há evidência de Safari/iOS, Android real, browsers embutidos ou leitor de tela.

## Reprodução automática na prévia interna

Na configuração anterior de 30 segundos, uma passagem completa em Chrome headless, 1440×900, Intel UHD 630, levou 30,02 s entre o início da rolagem e a marca. Nas seis amostras da janela móvel de quadros, a média ficou entre 60,0 e 60,1 FPS e o percentil 95 entre 17,0 e 17,4 ms. Com o início imediato, a duração de 25 segundos foi medida em 25,03 s e a de 15 segundos, em 15,05 s. A medição em celulares reais continua pendente.

## Lighthouse

Depois de encerrar o servidor de desenvolvimento, o espaço livre aumentou para aproximadamente 219 MB, permitindo Lighthouse no build estático. A configuração mantém três rodadas por padrão; esta execução usou uma rodada por URL com `lhci autorun --collect.numberOfRuns=1`, em mobile simulado e Chrome local. Houve uma rodada inicial e outra após corrigir os nomes acessíveis da marca/capítulos; a tabela contém a rodada final.

| Página | Performance | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 100 | 100 | 100 | 63 | 951 ms | 0,00064 | 12,7 ms |
| `/planos/` | 100 | 100 | 100 | 63 | 1.022 ms | 0 | 59 ms |
| `/contato/` | 100 | 100 | 100 | 63 | 1.092 ms | 0 | 37 ms |

O comando terminou com exit 1 apenas pela asserção SEO >=95 nas três URLs: a prévia está bloqueada para indexação por `noindex`, de forma deliberada. Não removemos essa proteção para elevar nota. As demais asserções configuradas passaram. O audit adicional de coerência entre rótulo visível e nome acessível revelou um problema na rodada inicial; foi corrigido e ficou aprovado ou não aplicável na rodada final.

Evidências: `docs/lighthouse-summary.json`, `docs/lighthouse/manifest.json` e relatórios HTML/JSON correspondentes. LCP/CLS/TBT são de laboratório, uma rodada por URL; não representam o percentil 75 real, INP ou certificação de desempenho em aparelhos móveis. O gate final de hardware continua pendente.
