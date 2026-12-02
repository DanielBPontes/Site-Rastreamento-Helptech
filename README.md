# HelpTech Rastreamento — cópia local

Protótipo do site descrito em `prompt-helptech-rastreamento.md`, com narrativa 3D controlada pela rolagem e páginas comerciais em HTML estático. A entrega usa conteúdo, identidade e modelos provisórios. Nada foi publicado. O bloqueio de produção permanece ativo até aprovação dos insumos e validação dos gates do prompt.

## Instalar e abrir

Requisitos: Node.js 24 LTS (mínimo técnico do Astro instalado: 22.23.4), npm e git. Não é necessário Blender para executar o protótipo procedural.

```powershell
npm ci
npm run assets
Copy-Item .env.example .env
npm run dev
```

Abra [a prévia local](http://127.0.0.1:4321/). As variáveis de contato podem permanecer vazias: o site explica a configuração pendente e não envia dados para um destino fictício. Se a porta estiver ocupada, use a URL impressa no terminal; os testes esperam a porta 4321 livre.

Astro 7.4.14 substitui a major 6 indicada no prompt devido aos resultados da auditoria de segurança. TypeScript permanece fixado em 6.0.3. Consulte `docs/RESEARCH.md` e `docs/DECISIONS.md`.

## Comandos

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Servidor local em 127.0.0.1. |
| `npm run assets` | Prepara fontes, licenças e decodificadores locais; gera estudos apenas se faltarem. Preserva os pôsteres capturados. `npm run assets -- --reset-posters` restaura os estudos vetoriais. |
| `npm run check` | Verificação Astro e TypeScript. |
| `npm test` | Testes unitários com Vitest. |
| `npm run build` | Build de prévia em `dist/`; aceita provisórios com aviso e atualiza pendências e orçamentos. |
| `npm run build:prod` | Bloqueia conteúdo ou assets provisórios antes de gerar produção. A falha atual é esperada. |
| `npm run preview` | Serve o build estático localmente. |
| `npm run test:e2e` | Testes de navegador; requer dev já aberto na porta 4321. |
| `npm run capture` | Captura os seis quadros do canvas desktop/mobile; requer WebGL e servidor 4321. |
| `npm run test:perf` | Lighthouse mobile de `/`, `/planos/` e `/contato/`; requer build existente e Chrome/Chromium. |
| `node scripts/measure-experience.mjs --cpu=1` | Amostra local de quadros por cena; `--cpu=4` aplica throttling de CPU. |
| `npm audit` | Auditoria de dependências no registro npm. |

Para instalar os navegadores de teste e executar a suite:

```powershell
npx playwright install chromium firefox webkit
# Em outro terminal, mantenha npm run dev aberto.
npm run test:e2e
```

A suite cobre 1440×900, 1280×720, 390×844 e 360×800, incluindo scroll nos dois sentidos, fallback, teclado, formulário e axe. Capturas determinísticas ficam em `docs/screenshots/`. O envio de formulário nos testes usa uma rota interceptada e dados fictícios, sem transmissão a um serviço real.

Nesta máquina, o Chromium esperado pelo pacote não estava no cache e o disco ficou sem espaço para o download. A QA Chromium usou o Chrome instalado com `$env:PLAYWRIGHT_CHANNEL='chrome'`; Firefox e WebKit usaram os binários já existentes. `PLAYWRIGHT_COMPACT=true` desliga traces Playwright e o relatório HTML para economizar espaço; as asserções e capturas visuais explícitas continuam iguais.

Para Lighthouse, se não houver Chrome instalado, aponte para o Chromium do Playwright:

```powershell
$env:CHROME_PATH = node -e "console.log(require('@playwright/test').chromium.executablePath())"
npm run build
npm run test:perf
```

O Lighthouse serve `dist/` na porta 4322, faz três rodadas por URL e grava relatórios em `docs/lighthouse/`. A configuração cobra Performance 85 na home e 95 nas páginas comerciais, além de 95 em acessibilidade, boas práticas e SEO. O modo local sem domínio aprovado usa `noindex`; isso pode reprovar a meta de SEO de produção. Métricas headless e Lighthouse não comprovam INP de campo nem desempenho em Android/iPhone físicos. Os resultados e limites devem constar em `docs/PERFORMANCE.md`.

Nesta entrega foram executadas rodadas com `--collect.numberOfRuns=1`: a final marcou 100 em Performance, Acessibilidade e Boas práticas nas três páginas; SEO ficou em 63 por noindex, gerando exit 1 esperado nessa asserção. Consulte `docs/lighthouse-summary.json`. Os servidores temporários de QA foram encerrados; use `npm run dev` para reabrir a prévia.

As medições por cena usam o mesmo `PLAYWRIGHT_CHANNEL` opcional. Com espaço suficiente, `PERF_TRACE=true` ativa um trace CDP gravado diretamente em `docs/perf/experience-cpu-N.trace.json.gz`; por padrão são geradas apenas as métricas JSON.

## Conteúdo, contatos e aprovação

`src/content/site.json` é a fonte dos textos comerciais e institucionais. Cada entrada contém `value`, `status: confirmado | provisorio` e `nota` quando depender de aprovação. Substitua os valores e altere o status somente após confirmação. Não remova o bloqueio para contornar pendências.

Configurações de contato estão em `src/config/site.ts`; copie `.env.example` para `.env` e preencha as variáveis necessárias. Tudo que começa com `PUBLIC_` é público. O endpoint de leads deve implementar autorização/antispam no servidor receptor, aceitar POST JSON e liberar CORS apenas para os domínios aprovados. O site estático não hospeda um receptor de leads.

- `PUBLIC_WHATSAPP_NUMBER`: DDI, DDD e número oficial, apenas dígitos.
- `PUBLIC_WHATSAPP_MESSAGE`: mensagem inicial aprovada.
- `PUBLIC_PLATFORM_URL`: URL HTTPS da plataforma dos clientes; vazia oculta o link.
- `PUBLIC_LEAD_ADAPTER`: `webhook` ou `whatsapp`.
- `PUBLIC_LEAD_ENDPOINT`: destino HTTPS para POST JSON. No desenvolvimento, loopback HTTP é aceito para testes.
- `PUBLIC_SITE_URL`: domínio canônico aprovado; vazio mantém a prévia sem indexação.
- `PUBLIC_SHOW_PROVISIONAL`: `true` durante revisão; ocultar os selos não libera o build de produção.

Sem destino, o formulário valida os campos e informa que nenhum dado foi enviado. No adaptador WhatsApp, a mensagem abre na conversa e depende da confirmação de envio pelo visitante. Consentimento começa desmarcado. Não há analytics ou cookies não essenciais configurados.

## Assets e experiência

Coloque os insumos oficiais em `briefing/marca/` e `briefing/produto/`. Fontes brutas ficam em `assets-src/`; saídas provisórias em `public/assets/provisional/`. Não edite manualmente arquivos gerados: altere o script de origem e regenere. `npm run capture` substitui os estudos de fallback por quadros do WebGL e recusa sobrescrever com fallback estático.

`node scripts/prepare-model-preview.mjs` regenera o sedã e as ruas a partir dos GLB versionados. `node scripts/prepare-night-globe.mjs` regenera a textura do globo a partir dos dados do Natural Earth. `node scripts/prepare-brand.mjs` regenera a versão da logo sobre fundo escuro. Em WebGL, `?modelos=procedurais` abre a variante de comparação.

O engine vive em `src/experience/`. As faixas das seis cenas e câmeras ficam no storyboard declarativo. Em desenvolvimento ou com `?test`, `window.__experience` permite `setProgress`, `getProgress`, `waitForIdle`, `getStats` e `getTier`. `?test&tier=0` permite revisar o modo estático. Todos os textos e links principais continuam no HTML inicial.

O carro, as ruas e a Terra noturna da prévia usam fontes listadas em `CREDITS.md`. O aparelho permanece conceitual e a rota é fictícia. A fase de assets finais aguarda validação em hardware.

## Hospedagem estática futura

As instruções abaixo são de preparação. Nenhum deploy é executado por estes arquivos. Primeiro conclua `docs/PENDENCIAS.md`, aprove os textos jurídicos, remova/substitua os assets provisórios e obtenha um `npm run build:prod` aprovado. Configure domínio e endpoint de leads no ambiente do host antes do build.

| Host | Comando de build | Pasta publicada | Observação |
| --- | --- | --- | --- |
| Cloudflare Pages | `npm ci && npm run build:prod` | `dist` | Fixar Node 24; incluir no repositório os assets aprovados gerados pelo pipeline. |
| Netlify | `npm ci && npm run build:prod` | `dist` | Variáveis públicas são incorporadas no build. |
| Vercel | `npm ci && npm run build:prod` | `dist` | Framework Astro com saída estática, sem adaptador de servidor. |
| Servidor próprio | `npm ci`, assets aprovados, `npm run build:prod` | Conteúdo de `dist` | Nginx pode servir sem Node no runtime. |

`npm run assets` nesta versão gera placeholders e deve ser adaptado ao pipeline aprovado antes de publicação. Não basta apagar os provisórios para que o site final esteja pronto.

Nginx: use uma instalação TLS já configurada, diretório de saída dedicado e, dentro do bloco HTTPS, uma configuração equivalente a:

```nginx
root /var/www/helptech-rastreamento/dist;
index index.html;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; worker-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" always;
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml model/gltf-binary application/wasm application/octet-stream;
location / { try_files $uri $uri/ =404; add_header Cache-Control "no-cache"; }
location /_astro/ { expires 1y; add_header Cache-Control "public, immutable"; }
location ~ \.glb$ { types { model/gltf-binary glb; } }
location ~ \.ktx2$ { types { image/ktx2 ktx2; } }
location ~ \.wasm$ { types { application/wasm wasm; } }
location ~ \.bin$ { types { application/octet-stream bin; } }
error_page 404 /404.html;
```

Revise `connect-src` para incluir apenas o endpoint de leads aprovado e ajuste a CSP conforme os relatórios do build. Em Nginx, `add_header` dentro de `location` pode interromper a herança dos demais cabeçalhos: aplique um include comum de segurança em cada location ou use a diretiva de herança suportada pela versão instalada. `frame-ancestors` exige cabeçalho HTTP. Recursos sem hash não devem receber cache immutable.

## Evidências e estado da entrega

- `docs/PROGRESS.md`: fases e gates.
- `docs/DECISIONS.md` e `docs/RESEARCH.md`: escolhas técnicas e fontes.
- `docs/STORYBOARD.md`: intenção das cenas.
- `docs/PENDENCIAS.md`: conteúdo e assets ainda não aprovados.
- `docs/PERFORMANCE.md`: medições e limites de validação.
- `docs/RELATORIO-V1.md`: resultado local e próximos passos.
- `CREDITS.md`: origem e licenças.

O projeto só atende à definição final de V1 depois que as evidências requeridas estiverem registradas e os gates restantes tiverem sido aprovados.
