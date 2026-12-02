# Prompt definitivo — site HelpTech Rastreamento (V1)

> Como usar: preencha o bloco de insumos da seção 2 (campo vazio conta como "não fornecido"), coloque logotipo, fotos e textos na pasta `briefing/` e cole o texto inteiro no Claude Code ou no Codex, na raiz de um repositório vazio. Para manter a formatação, exporte esta aba em Markdown antes de colar.

## 1. Papel, missão e modo de trabalho

Você é um creative developer sênior, com domínio de Three.js, GLSL, GSAP, performance web, acessibilidade e design de interface. Sua missão é construir, testar e entregar a V1 funcional do site da solução de rastreamento veicular da HelpTech, publicável em domínio próprio.

O site é um filme publicitário interativo. Uma sequência 3D contínua, renderizada em tempo real e controlada pelo scroll, leva do rastreador ao veículo, do veículo ao mapa, do mapa ao planeta e termina na marca e na conversão. Rolar para baixo avança o filme; rolar para cima rebobina.

Modo de trabalho:

- Trabalhe de forma autônoma e desenvolva de fato. Não entregue apenas exemplos ou sugestões.
- Não pare para perguntar. Quando faltar um dado, use um provisório marcado (seção 2) e siga. Pare apenas antes de ações irreversíveis ou que custem dinheiro: contratar serviço, publicar em produção, apagar dados.
- Antes de programar, crie na raiz um `AGENTS.md` com as regras deste prompt resumidas e um `CLAUDE.md` contendo apenas a linha `@AGENTS.md`. Assim Claude Code e Codex leem as mesmas instruções.
- Mantenha `docs/PROGRESS.md` (feito e pendente) e `docs/DECISIONS.md` (decisões curtas com motivo). Atualize ambos ao fim de cada fase.
- Use git desde o início: um commit por etapa coerente, mensagens claras, nunca segredos no repositório.
- Antes de usar uma biblioteca, consulte a documentação atual da versão instalada. Várias APIs de Three.js, GSAP e Astro mudaram entre 2025 e 2026; não confie na memória.
- Nada está pronto só porque compila. Pronto é o que foi visto rodando no navegador, medido e testado (seção 14).

## 2. Contexto do projeto e insumos

A HelpTech vende uma solução de rastreamento veicular e quer um site exclusivo para ela: experiência cinematográfica, tecnológica e comercialmente eficaz. O público inclui pessoas físicas e empresas com frota.

O bloco abaixo deve ser preenchido antes do início. Campo vazio significa "não fornecido".

```yaml
marca:
  nome_comercial_da_solucao: ""     # ex.: HelpTech Rastreamento
  dominio: ""
  cores_oficiais_hex: []
  fontes_licenciadas: []
  arquivos_de_marca: "briefing/marca/"
produto:
  fotos_e_dimensoes: "briefing/produto/"
  nivel_de_detalhe_3d: ""          # fiel | estilizado | silhueta
  funcionalidades_confirmadas: []
  tecnologia_de_comunicacao: ""     # só se confirmada
comercial:
  planos_e_precos: ""               # ou "não publicar"
  cobertura: ""
  whatsapp: ""
  mensagem_inicial_whatsapp: ""
  url_plataforma_clientes: ""
  destino_dos_leads: ""             # webhook, e-mail ou CRM
  analytics: ""                     # nenhum | umami | plausible
institucional:
  razao_social: ""
  cnpj: ""
  endereco: ""
  politica_de_privacidade: ""       # texto aprovado ou "pendente"
narrativa:
  frase_cena_03_aprovada: ""        # vazio = usar a alternativa segura
mapa:
  cidade_base: ""
  bbox: ""                          # opcional: oeste,sul,leste,norte
```

Regras para dados ausentes:

1. Crie `src/content/` como fonte única de todo texto comercial e institucional. Cada item tem `status: confirmado | provisorio` e, quando provisório, uma `nota` dizendo o que falta.
2. Textos provisórios são neutros e plausíveis, sem números, preços, prazos, cobertura, certificações, integrações ou garantias. Aceitável: "Planos sob consulta". Proibido: "Cobertura em todo o Brasil".
3. Assets provisórios ficam em `public/assets/provisional/` e exibem um selo "PROVISÓRIO" quando `PUBLIC_SHOW_PROVISIONAL=true`, ligado em desenvolvimento e staging.
4. `npm run build:prod` falha se houver item `provisorio` ou asset em `provisional/`, listando o que falta. `npm run build` (staging) passa com aviso.
5. Gere `docs/PENDENCIAS.md` com tudo que a HelpTech ainda precisa enviar.
6. Sem cidade-base definida, use uma cidade brasileira de grande porte como provisória e registre a escolha.

## 3. Regras inegociáveis

- **Verdade comercial.** Não invente preços, funcionalidades, cobertura, certificações, integrações, prazos ou garantias. Frases que dependem de aprovação jurídica ficam provisórias.
- **Instalação conceitual.** Nunca mostre nem sugira onde o rastreador é instalado num veículo real. Na cena 02, a integração é simbólica: o aparelho vira um núcleo de luz no centro geométrico do carro.
- **Detalhe do aparelho.** Siga `nivel_de_detalhe_3d`. Sem definição, use a versão estilizada: silhueta, proporções e materiais fiéis, sem conectores, etiquetas, números de série ou padrões reais de LED.
- **Dados de rastreamento.** Rotas, coordenadas, velocidades e horários exibidos são fictícios e levam o selo "Simulação ilustrativa". Nenhum dado de cliente.
- **Globo.** O planeta é metáfora de conectividade. Sem arcos ligando o Brasil a outros países e sem texto que sugira cobertura mundial.
- **Carro.** Genérico, sem logotipo nem desenho reconhecível de fabricante, com licença comercial verificada.
- **Tempo real, não vídeo.** A experiência principal é renderizada em WebGL. Vídeo e GIF não são solução principal; imagens estáticas só no modo de fallback.
- **Scroll do usuário.** Sem snap forçado, sem bloqueio, sem atraso perceptível. A barra de rolagem nativa continua existindo.
- **Conteúdo antes do 3D.** Títulos, textos e CTAs estão no HTML inicial e funcionam sem JavaScript.
- **Acessibilidade e desempenho são requisitos**, não acabamento (seções 9 e 10).
- **Licenças.** Toda biblioteca, fonte, modelo, textura e dado tem licença compatível com uso comercial na web, registrada em `CREDITS.md`. Nada marcado como "editorial use only".
- **Sem serviços pagos obrigatórios.** O site roda em qualquer hospedagem estática; serviços externos são opcionais e ficam atrás de adaptadores.
- **Segurança.** Nenhum segredo no repositório ou no bundle. Nenhum script, fonte ou decodificador carregado de CDN de terceiros em produção.

## 4. Stack técnica

Instale a versão estável mais recente de cada pacote na data da instalação e registre as versões em `docs/DECISIONS.md`. Os mínimos abaixo foram verificados em dezembro de 2026.

| Camada | Escolha | Mínimo | Observações |
| --- | --- | --- | --- |
| Runtime | Node.js LTS | 22 | Exigido pelo Astro 6 |
| Framework | Astro | 6.x | Saída estática; uma ilha para a experiência 3D; demais páginas sem JavaScript |
| Linguagem | TypeScript em modo strict | 6.0 | Fixe a versão 6 (npm i -D typescript@6), pois o pacote mais recente já é o 7.x. Não migrar para 7.x enquanto o `astro check` não suportar a API do TypeScript 7.1 |
| 3D | three | r186 | `WebGLRenderer` (WebGL2) e shaders GLSL via `ShaderMaterial` ou `onBeforeCompile`. Sem `WebGPURenderer` na V1 |
| Animação | gsap | 3.15 | ScrollTrigger, SplitText e CustomEase; GSDevTools só em desenvolvimento |
| Scroll suave | lenis | 1.3 | Só com ponteiro fino (desktop); desligado em toque e com `prefers-reduced-motion` |
| Estilo | Tailwind CSS via `@tailwindcss/vite` | 4.x | Configuração no CSS com `@theme`; tokens em variáveis CSS |
| Ícones | @lucide/astro | 1.x | Importar ícones individualmente |
| Tier de GPU | @pmndrs/detect-gpu | 6.x | Benchmarks servidos de `/benchmarks/` no próprio domínio |
| Decodificação | MeshoptDecoder e transcoder Basis do three | — | Copiar para `public/decoders/` no build |
| Depuração | lil-gui e overlay próprio de FPS | — | Só em desenvolvimento ou com `?debug`, fora do bundle de produção |
| Testes | Playwright, @axe-core/playwright, Vitest, @lhci/cli | — | Ver seção 14 |
| Build de assets | @gltf-transform/cli, KTX-Software (`toktx`), Blender 5.2 LTS em linha de comando, sharp | — | Scripts versionados em `scripts/` |

Não use React, React Three Fiber, Drei, shadcn/ui, Motion, Theatre.js, MapLibre, globe.gl, three-globe, cobe, Next.js, jQuery ou Locomotive Scroll. Se surgir uma necessidade real, registre o motivo em `docs/DECISIONS.md` antes de adicionar a dependência.

Lenis: `autoRaf: false`, `lenis.raf()` chamado pelo `gsap.ticker`, `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker.lagSmoothing(0)`. Interpolação moderada, perto de 0,1.

Fontes: auto-hospedadas em WOFF2, `font-display: swap`, subconjuntos latin e latin-ext. Sem fonte da marca, use uma família variável de código aberto (SIL OFL) com eixos de largura e peso, como Mona Sans.

## 5. Arquitetura do projeto

Estrutura de pastas (ajuste nomes, preserve as fronteiras):

```text
/
├─ AGENTS.md  CLAUDE.md  README.md  CREDITS.md
├─ astro.config.mjs  lighthouserc.json  playwright.config.ts
├─ briefing/             insumos da HelpTech (fora do build)
├─ assets-src/           fontes brutas: .blend, dados OSM, texturas originais
├─ docs/                 PROGRESS, DECISIONS, STORYBOARD, ASSETS, PERFORMANCE,
│                        PENDENCIAS, RELATORIO-V1, screenshots/
├─ scripts/              pipeline de assets e dados (Node e Blender headless)
├─ public/
│  ├─ assets/            models/ textures/ geo/ posters/ provisional/
│  ├─ decoders/  benchmarks/  fonts/
├─ src/
│  ├─ content/           textos e dados comerciais com status
│  ├─ config/            site.ts (contatos, URLs, flags) e theme.css (tokens)
│  ├─ layouts/  pages/  components/
│  └─ experience/        a ilha 3D
│     ├─ index.ts        montagem, detecção de capacidade, ciclo de vida
│     ├─ timeline/       master.ts, scenes.ts (faixas e alvos), easing.ts
│     ├─ scroll/         Lenis, ScrollTrigger e modo reduzido
│     ├─ render/         renderer, loop sob demanda, quality manager, context lost
│     ├─ camera/         rig, curvas, enquadramento por breakpoint
│     ├─ world/          zoom-stack, device, vehicle, city, region, globe
│     ├─ materials/  shaders/
│     ├─ assets/         carregador por cena, cache e descarte
│     ├─ hud/            sincronia da camada HTML com a timeline
│     └─ debug/          GSDevTools, lil-gui, FPS (só dev ou ?debug)
└─ tests/                e2e/ visual/ a11y/ perf/
```

Princípios:

- **Fonte única de progresso.** Uma timeline GSAP pausada (`master`), com um rótulo por cena, é controlada por um ScrollTrigger com `scrub` sobre a seção `#experiencia`. Câmera, mundo, materiais, HUD e textos leem dessa timeline; nenhum módulo calcula progresso por conta própria.
- **Palco fixo, conteúdo que rola.** `#experiencia` tem altura configurável (perto de `700svh` no desktop e `450svh` no mobile) e contém um palco `position: sticky; top: 0; height: 100svh` com o canvas e as camadas HTML. Use sticky em vez do `pin` do ScrollTrigger.
- **Uma cena, um renderizador, um contexto WebGL** do início ao fim. Mapa e globo vivem na mesma cena.
- **Storyboard declarativo.** `scenes.ts` descreve cada cena: faixa de progresso, alvos de câmera por breakpoint, camadas visíveis, textos e eventos. Ajustar o filme é editar dados, não lógica.
- **Módulos com ciclo de vida explícito.** Tudo que aloca GPU tem `dispose()`. Nada de estado global solto.
- **API de teste.** Em desenvolvimento e no modo de teste (`?test`), exponha `window.__experience` com `setProgress(p)`, `getProgress()`, `waitForIdle()`, `getStats()` e `getTier()`, para testes e capturas determinísticos.

## 6. Storyboard técnico

Escreva este storyboard em `docs/STORYBOARD.md` e em `scenes.ts`. As faixas de progresso são ponto de partida: ajuste-as depois de ver o greybox rodando. Cada fronteira tem uma zona de 2% a 4% em que duas cenas coexistem.

**Escala e precisão.** O filme vai de centímetros (o rastreador) ao diâmetro da Terra (12.742 km). Não mova a câmera por essas distâncias em unidades reais. Implemente um `ZoomStack`: um valor `zoomLog` (log10 dos metros visíveis no quadro) define a escala de cada camada, a câmera fica a poucas unidades da origem e cada camada entra e sai por crossfade na sua faixa útil. Use `logarithmicDepthBuffer` só se o teste mostrar conflito de profundidade que o ZoomStack não resolva.

### Cena 01 — O dispositivo (0,00–0,14)

- **Intenção:** o rastreador como joia técnica: pequeno, preciso, valioso.
- **Câmera:** macro, distância curta, FOV entre 28° e 32°, órbita automática lenta (±6°) que para no primeiro scroll. Profundidade de campo simulada pelo fundo desfocado, sem pós-processamento de DOF.
- **Objeto:** modelo centralizado, rotação inicial discreta, sombra de contato pré-calculada.
- **Luz:** estúdio sem HDR baixado: `RoomEnvironment` ou ambiente feito com planos emissivos e `PMREMGenerator`, uma luz principal e uma luz de recorte. Reflexos controlados, sem brilho estourado.
- **Texto:** "Pequeno no tamanho. Gigante na proteção." Revelação por máscara de linha com SplitText.
- **Convite ao scroll:** linha vertical fina que se desenha devagar, com "Role para começar". Some no primeiro scroll.
- **Pôster:** o primeiro quadro desta cena é exportado em AVIF e serve como imagem LCP até o canvas assumir, no mesmo enquadramento.

### Cena 02 — Do dispositivo ao veículo (0,14–0,32)

- **Intenção:** o aparelho se integra ao carro sem revelar onde é instalado.
- **Câmera:** recua e sobe um pouco; o rastreador encolhe na composição enquanto o carro surge ao redor dele. O FOV abre para 35° a 40°.
- **Transição:** a carroceria entra em modo raio X: casca externa com fresnel (bordas acesas, faces frontais quase transparentes) e uma estrutura interna simplificada em linhas. O rastreador viaja até o centro geométrico do carro e vira um núcleo de luz, do qual linhas finas percorrem a estrutura.
- **Coerência espacial:** o rastreador nunca some nem é trocado por outro objeto até virar o núcleo.
- **Saída:** o raio X recua, a pintura volta e o núcleo continua pulsando suavemente por dentro.
- **Texto:** "Tecnologia integrada à sua segurança."

### Cena 03 — Ativação e conectividade (0,32–0,46)

- **Intenção:** o sistema ganha vida com elegância, sem estética de videogame.
- **Câmera:** meia-volta de 25° a 40° ao redor do carro, baixa, com leve inclinação.
- **Efeitos:** um contorno luminoso percorre a silhueta uma vez; ondas de sinal concêntricas saem do núcleo (shader em anel, poucas instâncias); um pulso de localização toca o solo. No máximo um pulso por segundo e nada pisca mais de três vezes por segundo.
- **Telemetria em HTML:** duas ou três leituras ilustrativas, como "Sinal estável" e "Última posição: agora", com algarismos tabulares e o selo "Simulação ilustrativa". Nenhum número que pareça especificação do produto.
- **Texto:** `frase_cena_03_aprovada`; se vazio, "Seu veículo. Conectado a você." A frase "Seu veículo. Sempre conectado." fica no conteúdo como provisória, aguardando o jurídico.

### Cena 04 — Do veículo ao mapa (0,46–0,68)

- **Intenção:** sair do objeto para o território: veículo, rua, bairro, cidade, região.
- **Câmera:** sobe e se afasta em arco até uma vista quase vertical, com `zoomLog` crescendo sem pausa.
- **Mundo:** quando o carro chega a cerca de 20 px de altura na tela, ele se funde num marcador (disco com pulso). As ruas da cidade-base aparecem como linhas finas sobre fundo escuro; vias principais mais claras; bairros e o contorno da cidade entram por camadas.
- **Três batidas, cada uma com seu trecho de scroll:**
  1. "Saiba onde está." O marcador pulsa.
  2. "Onde esteve." Um rastro de percurso se desenha pelas ruas (`uDrawProgress`).
  3. "Para onde vai." Um vetor curto de direção à frente do marcador.
- **Dados:** geometria real das ruas (OpenStreetMap) pré-processada no build e rota fictícia sobre ela. Atribuição "© colaboradores do OpenStreetMap" visível durante a cena e selo "Simulação ilustrativa".

### Cena 05 — Da cidade ao planeta (0,68–0,86)

- **Intenção:** a distância deixa de importar.
- **Câmera:** o afastamento continua: região, país, continente, Terra inteira.
- **Mapa vira esfera:** a camada regional (contornos do Natural Earth em longitude e latitude) passa por um shader que interpola entre a projeção plana e a esfera (`mix(plano, esfera, uMorph)`). Quando a curvatura aparece, o globo completo assume por crossfade. Alternativa aceita: crossfade direto, com escala e posição perfeitamente alinhadas.
- **Globo:** esfera com textura noturna das luzes das cidades (NASA Black Marble) em KTX2, atmosfera por fresnel numa casca ligeiramente maior e rotação lenta só enquanto a cena estiver ativa. Pontos e linhas de comunicação genéricos, sem destino geográfico.
- **Marcador:** o ponto do veículo continua visível no globo, na posição real da cidade-base.
- **Texto:** "Distância não precisa significar falta de controle."

### Cena 06 — Marca e conversão (0,86–1,00)

- **Intenção:** pousar. O ponto de luz do veículo se condensa no símbolo da HelpTech.
- **Câmera:** o globo recua e escurece; o marcador permanece e se transforma no símbolo (SVG da marca em HTML, alinhado com precisão ao ponto).
- **Texto:** nome comercial e uma assinatura ("Seu veículo. Sua tranquilidade." ou "Conectado ao que importa."); a outra fica como alternativa no conteúdo.
- **CTAs:** "Conversar no WhatsApp" (principal), "Receber uma proposta", "Ver planos" e "Entrar na plataforma", este só se houver URL.
- **Saída:** abaixo da experiência o site vira página comercial comum, e o canvas para de renderizar.

### Regras para todas as cenas

- Retroceder é tão bem acabado quanto avançar: teste cada transição nos dois sentidos.
- Easings e durações vêm de `easing.ts`, com três ou quatro curvas nomeadas. Nada de easing padrão espalhado pelo código.
- Textos entram e saem amarrados à timeline, nunca por observadores independentes.
- `gsap.matchMedia()` separa os valores de desktop, mobile e movimento reduzido.
- Uma régua de capítulos (01 a 06) mostra a posição no filme e permite pular para qualquer cena ou direto para os planos.

## 7. Direção de arte e design system

**Conceito: a luz é a voz do produto.** Tudo que é matéria (carro, ruas, planeta, interface) fica em neutros escuros e frios. Só o que o sistema emite (pulsos, rotas, marcador, núcleo) tem cor e brilho, e essa cor é a cor primária da HelpTech.

**Ousadia num só lugar:** o zoom contínuo do rastreador ao planeta. Interface, tipografia e layout ficam quietos, precisos e espaçosos ao redor dele. A qualidade de referência é a de apresentações da Apple, Porsche e Garmin, sem copiar nenhuma delas.

**Tokens** em `src/config/theme.css`, via `@theme` do Tailwind. Valores provisórios até a identidade oficial chegar:

| Token | Papel | Valor provisório |
| --- | --- | --- |
| `--color-night` | Fundo da experiência | Azul-petróleo muito escuro, nunca preto puro |
| `--color-matter` | Superfícies, carro e mapa | Cinza-azulado escuro |
| `--color-line` | Ruas, contornos e divisores | Cinza frio de baixo contraste |
| `--color-text` e `--color-text-muted` | Texto | Branco levemente quente e cinza claro, com contraste AA |
| `--color-signal` | Luz do sistema e CTA principal | Cor primária da HelpTech |
| `--color-signal-soft` | Halos e foco | A mesma cor com 20% a 30% de opacidade |

- Um único acento. Proibido: gradientes decorativos, vários neons, glassmorphism forte, grade de cards iguais e a mesma sombra cinza em tudo.
- **Tipografia:** uma família variável com eixos de largura e peso (fonte da marca ou Mona Sans). Títulos expandidos e pesados, em caixa alta e baixa, tratados como elemento visual; texto de apoio em largura normal; dados com `font-variant-numeric: tabular-nums`. Escala modular (por exemplo, razão 1,25) e linhas com até 70 caracteres.
- Evite os tiques de página gerada: rótulo em caixa alta acima de cada título, uma palavra do título em outra cor, seta "→" no fim de botões, fonte monoespaçada em rótulos de dados e animação de fade-up em todas as seções.
- **Layout:** textos da experiência alinhados à esquerda, em coluna estreita, num grid de 12 colunas no desktop e 4 no mobile. Muito espaço negativo. Numeração 01 a 06 só na régua de capítulos, onde há sequência real.
- **Movimento:** uma curva de easing assinatura para câmera e textos; textos revelados por máscara de linha; microinterações só em resposta à ação do usuário (hover, foco, envio).
- **Componentes:** botão primário, secundário e link; régua de capítulos; selos "Simulação ilustrativa" e "PROVISÓRIO"; botão flutuante de WhatsApp discreto; perguntas em `<details>`; formulário; cabeçalho mínimo; rodapé. Documente todos numa página interna `/design-system` com `noindex`.
- **Texto:** frases curtas, voz ativa, linguagem de quem usa. Todo botão diz o que acontece ao clicar. Erros de formulário dizem o que corrigir, sem pedir desculpas.
- **Processo:** antes de estilizar, escreva o plano visual (paleta, tipografia, layout, princípios) em `docs/DECISIONS.md` e revise-o contra este briefing. Use a skill frontend-design para criticar cada tela por screenshot e corrigir o que parecer genérico.

## 8. Pipeline de assets 3D e dados geográficos

Todo asset passa por scripts versionados em `scripts/`: entrada em `briefing/` ou `assets-src/`, saída otimizada em `public/assets/`. Nenhum arquivo otimizado é editado à mão.

**Rastreador**

1. Com fotos e dimensões em `briefing/produto/`, modele no Blender 5.2 LTS por script headless (`blender -b -P scripts/blender/build_tracker.py`), em escala real, com bisel, materiais PBR e oclusão ambiente assada. Alvo: até 15 mil triângulos e texturas de até 1024 px.
2. Sem fotos, gere um protótipo procedural (corpo de cantos arredondados, face superior com textura sutil, conector genérico) e marque como provisório.
3. Respeite `nivel_de_detalhe_3d` (seção 3).

**Veículo**

- Carro genérico premium, sem marca nem desenho reconhecível de fabricante, com licença comercial explícita: CC0, CC-BY com crédito ou licença de loja que permita uso comercial na web. Recuse "editorial use only".
- Fontes possíveis: Poly Haven (CC0), Sketchfab filtrado por licença, CGTrader ou TurboSquid com licença royalty-free, ou modelagem própria. Registre origem, autor, licença e URL em `CREDITS.md`. Se nenhum modelo adequado for encontrado, construa um carro estilizado no Blender por script e marque como provisório.
- Alvo: até 120 mil triângulos no desktop e 50 mil no mobile (LOD), materiais unificados, pintura com `MeshPhysicalMaterial` e clearcoat só no tier alto.
- Gere a estrutura interna do raio X como linhas (arestas selecionadas ou um proxy simplificado), nunca como wireframe de triângulos.

**Otimização glTF**

```bash
gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress ktx2
gltf-transform inspect out.glb
```

- KTX2 com UASTC para normal maps e texturas de destaque e ETC1S para o resto; exige `toktx` instalado. Gere versões por tier (`*.high.glb` e `*.low.glb`).
- O servidor comprime `.glb` com Brotli ou gzip (Meshopt rende mais assim) e envia `model/gltf-binary`, `image/ktx2` e `application/wasm`.

**Mapa da cena 04**

1. Baixe uma única vez, no build, as vias da `cidade_base` no OpenStreetMap: Overpass API para um bbox ou extrato do Geofabrik processado com osmium. Guarde o bruto em `assets-src/geo/` com a data de extração.
2. Simplifique, classifique por tipo de via, projete para metros locais e quantize num binário compacto, com centro e escala num JSON ao lado.
3. Desenhe com `LineSegments` e shader próprio: brilho por classe de via, revelação pela distância ao marcador e fade por `zoomLog`. Linhas com largura (`Line2`) só nas vias principais e só no tier alto.
4. Gere a rota fictícia por script sobre o grafo de ruas e anime com `uDrawProgress`.
5. Dados © colaboradores do OpenStreetMap, licença ODbL: atribuição visível na cena e em `CREDITS.md`.

**Região, continente e globo da cena 05**

- Litoral e fronteiras do Natural Earth (domínio público), escala 1:50m ou 1:110m, convertidos para longitude e latitude em binário.
- Textura noturna NASA Black Marble, em 2048×1024 (mobile) e 4096×2048 (desktop), em KTX2.
- Atmosfera por fresnel numa esfera 1% a 2% maior. Sem nuvens na V1.

**Pôster e quadros de fallback**

- `scripts/capture-frames.ts` abre a experiência com Playwright no modo de teste, chama `setProgress()` em pontos-chave e salva AVIF e WebP: o pôster da cena 01 (imagem LCP), um quadro por cena e por transição para o fallback, e a imagem Open Graph de 1200×630.

**Orçamento de transferência (comprimido)**

| Item | Desktop | Mobile |
| --- | --- | --- |
| Rastreador, com texturas | até 400 KB | até 250 KB |
| Veículo | até 1,5 MB | até 700 KB |
| Dados do mapa | até 600 KB | até 350 KB |
| Globo, texturas e contornos | até 1,2 MB | até 600 KB |
| Total de assets 3D | até 4 MB | até 2 MB |

## 9. Desempenho: metas, tiers e carregamento

**Metas**

- Core Web Vitals no percentil 75: LCP até 2,5 s em 4G, INP até 200 ms, CLS até 0,1.
- Lighthouse mobile na página inicial: Performance 85 ou mais (abaixo disso, justifique; nunca abaixo de 75), Acessibilidade, Boas práticas e SEO 95 ou mais. Páginas comerciais: Performance 95 ou mais.
- JavaScript inicial, antes do 3D: até 60 KB comprimido. Chunk da experiência: até 280 KB comprimido.
- 60 FPS em notebook com GPU integrada (Intel Iris Xe ou equivalente). 30 FPS ou mais, estáveis, em Android intermediário (classe Galaxy A35 ou Moto G de 2024) e em iPhone 12. No mobile, o percentil 95 do tempo de quadro fica em até 33 ms.
- Por quadro: até 80 draw calls no desktop e 40 no mobile; até 300 mil triângulos visíveis no desktop e 120 mil no mobile.
- Memória de textura: até 160 MB no desktop e 64 MB no mobile.

**Tiers de qualidade**

| Tier | Quando | O que roda |
| --- | --- | --- |
| 3, alto | detect-gpu tier 3 e FPS medido acima de 55 | DPR até 2, clearcoat, linhas com largura, bloom leve opcional |
| 2, médio | detect-gpu tier 2 ou FPS entre 40 e 55 | DPR até 1,5, materiais padrão, sem pós-processamento |
| 1, leve | detect-gpu tier 1, `saveData` ativo ou FPS abaixo de 30 por 2 s | DPR 1, LOD baixo, menos camadas e efeitos |
| 0, estático | Sem WebGL2, tier 0, contexto perdido ou falha de carga | Quadros AVIF da própria cena com a mesma timeline de textos |
| Movimento reduzido | `prefers-reduced-motion: reduce` | Quadros estáticos com crossfades curtos, sem câmera contínua nem pulsos em loop |

- O gerenciador de qualidade parte do tier do detect-gpu, mede o FPS real com média móvel e só desce de tier, com histerese. Não sobe no meio do filme.
- Dentro de cada tier, ajuste o DPR de forma contínua entre os limites.

**Carregamento**

1. HTML, CSS crítico e pôster AVIF com `fetchpriority="high"` chegam primeiro. Sem preloader de tela cheia.
2. Depois do evento `load`, ou em `requestIdleCallback`, e só se o tier permitir, baixe o chunk da experiência e o rastreador.
3. Cada cena pré-carrega a seguinte quando o progresso passa de cerca de 60% da cena atual. Se o usuário chegar antes do asset, mostre uma versão simples (silhueta ou linhas) sem travar o scroll.
4. O canvas substitui o pôster por crossfade quando o primeiro quadro estiver pronto, com câmera idêntica à do pôster.
5. Cache longo e `immutable` para arquivos com hash; `no-cache` no HTML.

**Renderização**

- Render sob demanda: desenhe só quando progresso, tamanho ou uma animação ativa mudarem. Pare o loop fora da tela (IntersectionObserver) e com a aba oculta.
- Reutilize geometrias e materiais, instancie repetições e mescle o que for estático.
- Sombras pré-calculadas; nenhum shadow map em tempo real.
- Trate `webglcontextlost` e `webglcontextrestored`: caia para o tier 0 sem quebrar a página.
- No tier 1, descarte camadas distantes; nos tiers 2 e 3, mantenha-as em memória para o retrocesso.

## 10. Mobile e acessibilidade

**Mobile, pensado desde o greybox**

- Enquadramento próprio por breakpoint em `scenes.ts`: objetos menores no quadro, câmera mais distante, composição vertical com o objeto acima do centro e o texto embaixo.
- Filme mais curto (cerca de 450svh contra 700svh) e batidas da cena 04 condensadas.
- Use `svh` e `dvh` e `ScrollTrigger.config({ ignoreMobileResize: true })` para a barra de endereço não causar saltos.
- Lenis desligado em toque; scroll nativo com `scrub` suave (0,3 a 0,6 s) na timeline.
- Alvos de toque de pelo menos 44 × 44 px; o botão de WhatsApp nunca cobre texto nem CTAs.
- Modelos e texturas da versão mobile, sem clearcoat, DPR máximo 1,5.
- Teste também nos navegadores embutidos de Instagram, WhatsApp e Facebook, além de Chrome e Safari.

**Acessibilidade: meta WCAG 2.2 AA, alinhada à ABNT NBR 17225:2025**

- Todo texto da narrativa é HTML real, em ordem lógica, com hierarquia de títulos. O canvas é decorativo (`aria-hidden="true"`), e uma descrição textual da sequência fica disponível para leitores de tela.
- O primeiro item focável é o link "Pular a animação", que leva aos planos. A régua de capítulos funciona por teclado.
- Foco sempre visível, ordem de tabulação coerente, nenhum foco preso no canvas.
- Com `prefers-reduced-motion`, sem movimento contínuo de câmera e sem pulsos em loop; só cortes ou crossfades curtos.
- Nada pisca mais de três vezes por segundo. Animação automática com mais de 5 s tem controle de pausa.
- Contraste mínimo de 4,5:1 para texto e 3:1 para componentes e foco, inclusive sobre o canvas; use um véu escuro atrás do texto quando preciso.
- SplitText com a opção de acessibilidade ativa: o leitor de tela recebe o texto inteiro, não os fragmentos.
- Formulário com rótulos visíveis, erros ligados aos campos por `aria-describedby` e sem CAPTCHA visual obrigatório.
- `lang="pt-BR"`, zoom até 200% sem perda de conteúdo e páginas funcionais sem JavaScript.

## 11. Estrutura comercial, SEO, privacidade e segurança

**Páginas**

| Rota | Conteúdo |
| --- | --- |
| `/` | Experiência e, abaixo dela: a solução, benefícios, para você, para empresas, como contratar, resumo de planos, perguntas frequentes e contato |
| `/planos` | Planos, se houver `planos_e_precos`; senão, "Planos sob consulta" com formulário |
| `/empresas` | Rastreamento para frotas, só com funcionalidades confirmadas |
| `/perguntas-frequentes` | Perguntas em `<details>`, vindas de `src/content/` |
| `/contato` | Formulário, WhatsApp, telefone e endereço |
| `/privacidade` e `/termos` | Textos aprovados; enquanto provisórios, bloqueiam o build de produção |
| `/404` | Página útil, com os links principais |

**Conversão**

- Cabeçalho mínimo com "Ver planos" e "Entrar na plataforma" (se houver URL). Botão flutuante discreto "Conversar no WhatsApp" a partir da cena 02, escondido sobre o formulário.
- WhatsApp por `https://wa.me/<número>?text=<mensagem codificada>`, configurado em `src/config/site.ts`.
- Formulário: nome, WhatsApp ou telefone, e-mail opcional, pessoa física ou empresa, número de veículos (se empresa), cidade, mensagem opcional e consentimento explícito para contato, com caixa desmarcada e link para a política de privacidade.
- Envio por adaptador `LeadAdapter`: `webhook` (POST JSON para URL configurável, padrão), `email` (função serverless opcional) e `whatsapp` (abre a conversa com os dados preenchidos). Antispam por campo-armadilha e tempo mínimo de preenchimento; Cloudflare Turnstile opcional.
- Estados claros: enviando, enviado (com o próximo passo) e erro (com a alternativa pelo WhatsApp).

**SEO**

- Título e descrição por página, canonical, `sitemap.xml`, `robots.txt`, Open Graph e cartão do X com a imagem capturada da cena.
- Dados estruturados `Organization` e `WebSite`; `FAQPage` nas perguntas frequentes; `Product` só com dados confirmados e sem preço inventado.
- Todo conteúdo indexável está no HTML estático.

**Privacidade (LGPD)**

- Nenhum cookie não essencial na V1. Analytics só se escolhido em `analytics`: Umami ou Plausible auto-hospedados, sem cookies.
- Se um dia houver cookie não essencial: banner com aceitar, rejeitar e gerenciar do mesmo tamanho, nada pré-ativado e revogação tão simples quanto o aceite, como orienta a ANPD.
- Eventos, se houver analytics: `scene_reached` (01 a 06), `cta_click`, `whatsapp_click`, `lead_submit`, `fallback_used` e `quality_tier`. Nenhum dado pessoal nos eventos.

**Segurança e hospedagem**

- Saída 100% estática, publicável em qualquer host. Documente Cloudflare Pages, Netlify e Vercel, e inclua um `nginx.conf` de exemplo para servidor próprio.
- Cabeçalhos: HSTS; CSP estrita com `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self' blob:` e `img-src 'self' data: blob:`; `Referrer-Policy: strict-origin-when-cross-origin`; `X-Content-Type-Options: nosniff`; `Permissions-Policy` mínima; `frame-ancestors 'none'`, que só funciona como cabeçalho HTTP, não em meta tag.
- Tipos MIME e compressão corretos para `.glb`, `.ktx2`, `.wasm` e `.bin`.
- Decodificadores, benchmarks e fontes servidos do próprio domínio.
- `npm audit` sem vulnerabilidades altas e versões travadas no lockfile.

## 12. Ferramentas do agente

Instale apenas de fontes oficiais. Skills e MCPs rodam com as suas permissões: antes de instalar qualquer outra, leia o `SKILL.md` e os scripts, fixe a versão ou o commit, rode `uvx mcp-scan@latest --skills` e registre em `docs/DECISIONS.md`.

| Ferramenta | Origem | Uso neste projeto |
| --- | --- | --- |
| Frontend Design | Anthropic, marketplace oficial | Plano visual e crítica de cada tela |
| webapp-testing | Anthropic (`anthropics/skills`) | Testes locais com Playwright, screenshots e logs |
| GSAP AI Skills | GreenSock (`greensock/gsap-skills`) | Timeline, ScrollTrigger, SplitText e performance |
| Chrome DevTools for agents | Google (`ChromeDevTools/chrome-devtools-mcp`) | Traces de performance, console, rede e memória |
| Playwright MCP | Microsoft (`@playwright/mcp`) | Navegar e inspecionar a página como usuário |
| Context7 | Upstash | Documentação atual por versão (opcional) |

No Claude Code:

```text
/plugin marketplace add greensock/gsap-skills
/plugin marketplace add ChromeDevTools/chrome-devtools-mcp
/plugin install chrome-devtools-mcp@chrome-devtools-plugins
claude mcp add playwright npx @playwright/mcp@latest
```

Depois de adicionar o marketplace da GreenSock, instale o plugin listado pelo `/plugin`. Instale o Frontend Design pelo mesmo comando, no marketplace oficial da Anthropic.

No Codex e em outros agentes compatíveis com Agent Skills:

```bash
npx skills add https://github.com/greensock/gsap-skills
npx skills add https://github.com/anthropics/skills --skill webapp-testing
```

```toml
# ~/.codex/config.toml
[mcp_servers.playwright]
command = "npx"
args = ["@playwright/mcp@latest"]

[mcp_servers.chrome-devtools]
command = "npx"
args = ["chrome-devtools-mcp@latest"]
```

- Não instale o Blender MCP: ele executa Python arbitrário dentro do Blender e tem uma vulnerabilidade de injeção de código registrada (CVE-2026-10688). Rode o Blender em modo headless com scripts versionados (`blender -b -P script.py`).
- Se uma ferramenta não estiver disponível no ambiente, siga sem ela: scripts do Playwright e o Chrome DevTools manual chegam aos mesmos resultados.

## 13. Plano de execução por fases

Cada fase termina num gate. Não avance com gate reprovado; registre o resultado em `docs/PROGRESS.md`.

1. **Ambiente.** Verifique Node, npm, git, Chrome, Blender e KTX-Software; instale o que faltar ou registre a ausência. Crie o repositório, `AGENTS.md`, `CLAUDE.md` e a estrutura de pastas. Gate: `npm run dev` abre uma página.
2. **Pesquisa dirigida.** Leia a documentação atual de Astro 6, three (renderer, GLTFLoader, KTX2Loader, MeshoptDecoder), GSAP (ScrollTrigger, SplitText, matchMedia) e Lenis. Registre qualquer mudança de API em relação a este prompt.
3. **Arquitetura e design system.** Tokens, tipografia, componentes base, página `/design-system` e conteúdo com status. Gate: axe sem violações e tokens aplicados.
4. **Storyboard técnico.** `docs/STORYBOARD.md` e `scenes.ts` com faixas, câmeras e textos de todas as cenas.
5. **Prova de conceito em greybox.** As seis cenas com primitivas: caixa no lugar do rastreador, cápsula no lugar do carro, linhas no lugar das ruas, esfera lisa no lugar da Terra. ZoomStack, timeline mestra, textos e régua de capítulos funcionando nos dois sentidos, no desktop e no mobile. Gate: screenshots em 11 pontos de progresso, de 0,0 a 1,0, e FPS medido.
6. **Validação de desempenho.** Meça antes de enfeitar: trace no Chrome, CPU com throttling de 4× e pelo menos um aparelho real. Gate: metas da seção 9 atingidas no greybox com folga de 30%.
7. **Assets.** Pipeline da seção 8: rastreador, veículo, dados do mapa, globo e pôster. Gate: orçamentos respeitados e `CREDITS.md` completo.
8. **Cenas 3D.** Substitua o greybox cena a cena, medindo FPS a cada troca.
9. **Transições.** Raio X, carro em marcador, mapa em globo e ponto em marca. Gate: cada transição revisada por sequência de quadros, nos dois sentidos.
10. **Estrutura comercial.** Páginas, formulário, WhatsApp, SEO e privacidade.
11. **Mobile.** Enquadramentos, duração, toque e navegadores embutidos.
12. **Testes automatizados e visuais** (seção 14).
13. **Correções.** Para cada defeito: reproduzir, isolar a causa, corrigir e provar com teste.
14. **Otimização final.** Bundle, assets, cache e CSP.
15. **Build de produção** e, se houver acesso, deploy em staging. Nunca publique em produção sem aprovação.
16. **Relatório final** (seção 14).

## 14. Testes, validação e definição de pronto

**Testes automatizados**

- Vitest para funções puras: faixas da timeline, ZoomStack, easings, adaptadores de contato e a trava de conteúdo provisório.
- Playwright em Chromium, WebKit e Firefox, com viewports de 1440×900, 1280×720, 390×844 e 360×800:
  - páginas abrem sem erro de console; links e CTAs funcionam; o formulário valida e envia para um webhook de teste;
  - `window.__experience.setProgress(p)` de 0,0 a 1,0 em passos de 0,1, com `waitForIdle()`, gera screenshots de comparação visual. WebGL headless roda por software, então use tolerâncias generosas;
  - a experiência é percorrida com scroll real, para baixo e para cima, sem erros e com o texto certo em cada cena;
  - movimento reduzido, ausência de WebGL e tier 0 são emulados, e o fallback é verificado;
  - axe sem violações sérias ou críticas em todas as páginas.
- Lighthouse CI com `lighthouserc.json` e asserções das metas da seção 9 em `/`, `/planos` e `/contato`.
- Script de orçamento que reprova o build quando assets ou chunks passam dos limites.

**Validação visual e de desempenho**

- Analise você mesmo os screenshots de cada ponto de progresso e de cada transição, no desktop e no mobile. Critique como diretor de arte (composição, legibilidade, ritmo, coerência espacial) e corrija.
- Grave traces de performance do filme inteiro no Chrome DevTools e registre por cena, em `docs/PERFORMANCE.md`: FPS médio, percentil 95 do tempo de quadro, draw calls e memória.
- FPS medido em CI não prova nada sozinho. Registre medições em hardware real ou declare explicitamente o que não pôde ser medido.

**Definição de pronto da V1**

- [ ] As seis cenas funcionam nos dois sentidos, no desktop e no mobile, nos três motores de navegador.
- [ ] Metas de desempenho e orçamentos atingidos, com evidência em `docs/PERFORMANCE.md`.
- [ ] Fallbacks testados: tier 0, sem WebGL, movimento reduzido e contexto perdido.
- [ ] Acessibilidade: axe limpo, navegação completa por teclado e narrativa lida por leitor de tela.
- [ ] Estrutura comercial completa, com WhatsApp e formulário configuráveis.
- [ ] Nenhum dado inventado; provisórios listados em `docs/PENDENCIAS.md`.
- [ ] `npm run build` gera saída estática; `npm run build:prod` falha apenas por pendências de conteúdo.
- [ ] README com instalação, comandos, variáveis de ambiente, deploy em três hosts e como trocar assets; `CREDITS.md` completo.

**Relatório final**

Entregue `docs/RELATORIO-V1.md` com: o que foi construído; decisões e desvios deste prompt, com o motivo; métricas medidas; screenshots por cena no desktop e no mobile; pendências da HelpTech; riscos conhecidos; e próximos passos sugeridos para a V2.
