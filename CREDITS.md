# Créditos e licenças

Conferência em 02/12/2026 nos manifests dos pacotes instalados. Licenças completas permanecem nos pacotes npm e no lockfile. Nenhum modelo comercial de loja ou asset marcado como uso editorial foi usado.

## Runtime e interface

| Recurso | Versão | Licença e origem |
| --- | --- | --- |
| Astro | 7.4.14 | MIT — [Astro](https://github.com/withastro/astro/blob/main/LICENSE) |
| Three.js | 0.187.0 | MIT — [mrdoob / contribuidores](https://github.com/mrdoob/three.js/blob/dev/LICENSE) |
| GSAP, ScrollTrigger, SplitText, CustomEase | 3.15.1 | GSAP Standard License, sem cobrança para o uso permitido nesta página comercial — [GreenSock / Webflow](https://gsap.com/standard-license/) |
| Lenis | 1.3.30 | MIT — [darkroom.engineering](https://github.com/darkroomengineering/lenis) |
| detect-gpu | 6.0.33 | MIT — [pmndrs](https://github.com/pmndrs/detect-gpu) |
| Tailwind CSS e plugin Vite | 4.3.5 | MIT — [Tailwind Labs](https://tailwindcss.com) |
| Lucide Astro | 1.86.0 | ISC — [Lucide](https://lucide.dev/license) |
| Mona Sans variável, via Fontsource | 5.3.0 | SIL Open Font License 1.1 — [Mona Sans](https://github.com/github/mona-sans), [pacote Fontsource](https://fontsource.org/fonts/mona-sans) |

Os binários WOFF2 são servidos pelo próprio projeto. A atribuição não transforma a tipografia provisória em identidade oficial da HelpTech.

Licença SIL completa acompanha os arquivos em `public/fonts/OFL.txt`. O transcoder Basis distribuído com Three.js usa Apache-2.0, conforme o README do pacote e a [licença oficial da Binomial](https://github.com/BinomialLLC/basis_universal/blob/master/LICENSE). Cópias das licenças de Three.js e Basis acompanham `public/decoders/`. Esses decodificadores são preparados para a etapa futura de assets e não são carregados pelo protótipo procedural.

## Modelos e ilustrações provisórios

O dispositivo estilizado, a estrutura de linhas, a versão procedural do globo, o símbolo temporário e as versões procedurais do veículo e da malha urbana foram criados por código neste projeto. Os modelos da prévia local continuam provisórios.

Rotas e telemetria do protótipo são fictícias e identificadas como simulação ilustrativa. Os dados terrestres do Natural Earth servem apenas à representação visual do planeta.

## Modelos da prévia local

- **Carro.** `NormalCar2`, do [Cars Pack de Quaternius](https://quaternius.com/packs/cars.html), obtido pelo [GLB publicado no Poly Pizza](https://poly.pizza/m/unqqkULtRU). CC0. A prévia usa pintura azul acinzentada e escala adaptada à cena.
- **Mapa fictício.** `road-straight` e `road-crossroad` do [City Kit (Roads) 2.2, publicado por Kenney](https://opengameart.org/content/city-kit-roads). CC0. As duas peças e o atlas compartilhado vêm do kit. A licença fornecida acompanha os arquivos.
- **Terra noturna.** Textura ilustrativa gerada com os dados [Land 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) e [Populated Places 1:110m](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-populated-places/) do Natural Earth, em [domínio público](https://www.naturalearthdata.com/about/terms-of-use/). As luzes são estilizadas a partir dos pontos das cidades.

As três geometrias são comprimidas no preparo da prévia. Os modelos importados ficam na pasta provisória. Em WebGL, `?modelos=procedurais` permite comparar o carro e o mapa anteriores.

## Marca HTech Rastreamento

Logotipo de 1080 × 384 e símbolo em SVG obtidos da própria [plataforma HTech Rastreamento](https://rastreamento.avalonlabs.com.br/). O [SVG original](https://rastreamento.avalonlabs.com.br/brand/htech-logo.svg) é usado nas páginas claras. A variante sobre fundo escuro preserva o desenho e o ciano e troca o preenchimento marinho pelo azul claro da referência. A marca pertence ao titular e permanece restrita ao contexto desta prévia.

## Ferramentas de desenvolvimento

| Pacote | Versão | Licença |
| --- | --- | --- |
| @astrojs/check | 0.9.12 | MIT |
| TypeScript | 6.0.3 | Apache-2.0 |
| Playwright | 1.65.2 | Apache-2.0 |
| @axe-core/playwright | 4.14.1 | MPL-2.0 |
| Vitest | 5.1.2 | MIT |
| Lighthouse CI | 0.16.1 | Apache-2.0 |
| sharp | 0.35.6 | Apache-2.0 |

Dependências transitivas conservam as respectivas licenças. Testes usam navegadores fornecidos pelo Playwright somente no ambiente local; eles não fazem parte da saída estática.
