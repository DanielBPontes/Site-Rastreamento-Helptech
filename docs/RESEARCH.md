# Pesquisa de documentação e versões

Consulta em 02/12/2026. Resultados do registro npm lidos por `npm view`, não inferidos pela data do prompt. Versões instaladas e travadas devem ser conferidas em package-lock.json.

| Pacote | Registro observado | Observação |
| --- | --- | --- |
| astro | latest 7.4.14; série 6 termina em 6.4.8 | Decisão final: 7.4.14. A auditoria da instalação em 6.4.8 encontrou problemas altos/críticos cuja correção exige a major 7. O desvio do mínimo Astro 6 foi preferido a manter uma versão vulnerável. |
| three | 0.187.0 | Superior ao mínimo r186. |
| gsap | 3.15.1 | Atende ao mínimo 3.15. |
| typescript | latest 7.0.2; série 6 em 6.0.3 | Fixar 6.0.3 conforme o prompt. |
| lenis | 1.3.30 | Atende ao mínimo 1.3. |
| @pmndrs/detect-gpu | 6.0.33 | Atende ao mínimo 6. |

## Astro

- A documentação de migração do [Astro 6](https://docs.astro.build/en/guides/upgrade-to/v6/) exige Node 22.12+ e descreve Vite 7. Node local 24.14 atende a esse requisito.
- A documentação do [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) foi consultada. O pacote 7.4.14 adotado exige Node >=22.23.4. Node local 24.14 atende; a troca foi registrada por motivo de segurança.
- Usar saída estática, textos em HTML e scripts apenas onde necessários. JSON local é suficiente para centralizar os dados, sem adicionar adaptador de servidor.

## Three.js

- [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer) é WebGL2; WebGL1 deixou de ser suportado na r163. Falha de criação do contexto precisa resultar em fallback.
- [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html): import explícito em `three/addons/loaders/GLTFLoader.js`, `loadAsync`, suporte a Meshopt/KTX2 por integração dos respectivos decodificadores. ImageBitmap não é liberado automaticamente com os recursos GPU.
- [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html): `setTranscoderPath('/decoders/basis/')`, `detectSupport(renderer)` antes de carregar texturas e `dispose()` ao encerrar. O wrapper e WASM vêm de `examples/jsm/libs/basis`.
- Esta entrega é um protótipo procedural. Não requer baixar glTF, KTX2 ou codecs enquanto os assets finais estiverem bloqueados pelo gate de desempenho.

## GSAP e rolagem

- [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/): `scrub: true` segue diretamente o scroll; valor numérico aplica atraso de interpolação. Não adicionar snap nem usar pin; o palco usa sticky do CSS.
- [gsap.matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia/): agrupar condições mobile/desktop/reduced-motion e limpar animações com `revert()`. Evitar a API antiga `ScrollTrigger.matchMedia`, depreciada.
- [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/): `type: 'lines'`, `mask: 'lines'` e `aria: 'auto'` preservam o título como unidade para leitores de tela. `autoSplit` requer criar animações em `onSplit` para acompanhar quebras de linha. Sem links dentro do texto dividido.
- [Lenis](https://github.com/darkroomengineering/lenis): `autoRaf:false`; ticker GSAP entrega segundos e `lenis.raf` recebe milissegundos. Associar `lenis.on('scroll', ScrollTrigger.update)`, remover listener/ticker no dispose e usar o CSS do pacote servido localmente. Usar apenas com ponteiro fino e sem redução de movimento.

## Tier de GPU

- [detect-gpu](https://github.com/pmndrs/detect-gpu): `getGPUTier({ benchmarksURL: '/benchmarks', glContext })` permite dados locais e evita criar segundo contexto provisório. O resultado diferencia BENCHMARK, FALLBACK, BENCHMARK_FETCH_FAILED, BLOCKLISTED e WEBGL_UNSUPPORTED.
- Os benchmarks são classificados em 0 a 3. Isso não mede FPS do próprio site: medir também os quadros locais e só reduzir qualidade durante a experiência.
- O projeto upstream informa que a origem dos dados deixou de ser atualizada em dezembro de 2025. Portanto, classificação inicial não deve substituir medição real ou bloquear automaticamente uma GPU recente não reconhecida.

## Teste local

- Referência Sites `references/preview/local.md` lida: servidor local retido para QA, sem cadastro ou publicação de Site.
- Playwright valida comportamento e pode usar renderização de software. Esses números não comprovam metas de Intel Iris Xe, Android físico ou iPhone 12.
- Nenhuma extensão, skill de terceiros, serviço ou configuração global foi instalada nesta pesquisa.
