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

Dispositivo estilizado, veículo genérico, estrutura de linhas, mapa de greybox, esfera e símbolo temporário são geometrias/ilustrações procedurais criadas especificamente neste projeto por código. Não reproduzem fabricante ou local real de instalação. Não derivam de modelos baixados. São provisórios e dependem de aprovação/substituição pelos insumos da HelpTech.

Rotas e telemetria do protótipo são fictícias, identificadas como simulação ilustrativa. Nesta etapa não foram incorporados dados OpenStreetMap, Natural Earth ou texturas NASA Black Marble. Esses recursos do pipeline final exigirão atribuição e registro próprios quando forem efetivamente adicionados.

## Modelos candidatos para uma próxima revisão

- **Carro.** O [Cars Bundle de Quaternius](https://poly.pizza/bundle/Cars-Bundle-FE5IWe6OMk) oferece carros em GLB sob CC0. Para testar um arquivo individual, o [Car Hatchback de Kay Lousberg](https://poly.pizza/m/BG0KAhmGDt) está em glTF e também usa CC0. Escolher uma carroceria genérica, sem marca de fabricante.
- **Mapa fictício.** O [City Kit (Roads) de Kenney](https://kenney-assets.itch.io/city-kit-roads) usa CC0 e traz vias e cruzamentos em glTF. Uma pequena seleção de peças é suficiente para complementar o mapa sem pesar a cena.

Estes são candidatos para avaliação. Os modelos em uso continuam procedurais.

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
