# Relatório da cópia local — HelpTech Rastreamento

Data: 02/12/2026. Escopo executado: protótipo local revisável do prompt original. Nenhum deploy, serviço pago, contato com terceiros ou envio de leads reais. Esta entrega não declara a V1 de produção concluída.

## Construído

- Projeto Astro estático, TypeScript strict, Three.js WebGL2, GSAP/ScrollTrigger, Lenis apenas em ponteiro fino e Tailwind 4.
- Seis cenas procedurais: dispositivo, integração simbólica no veículo, conexão, mapa inventado, globo conceitual e marca. Uma timeline e um renderizador; progresso reversível e ZoomStack logarítmico efetivamente aplicado às escalas.
- Capítulos por teclado, links diretos, skip link, fallback por cena, preferência de movimento reduzido dinâmica, pausa, context loss e ciclo de vida para navegação por histórico.
- Nove páginas: início, planos, empresas, perguntas, contato, privacidade, termos, 404 e design system. Conteúdo comercial/institucional em JSON com status e nota.
- Formulário com validação, campos condicionais para empresa, consentimento desmarcado, honeypot/tempo mínimo e adaptadores webhook/WhatsApp. Sem configuração, não transmite dados nem anuncia envio.
- Tipografia, scripts, decodificadores e imagens servidos localmente; sem analytics ou cookies não essenciais.
- Scripts de preparação, captura do canvas, orçamentos e bloqueio de produção; exemplos de cabeçalhos e hospedagem estática. Git com commits por etapas.

## Decisões e desvios

- Astro 7.4.14 adotado porque a auditoria da série 6 trouxe alertas altos/críticos sem correção nessa major. TypeScript permanece 6.0.3. Auditoria após a troca: zero vulnerabilidades.
- Rastreador, carro, mapa e globo são estudos provisórios. A variante local testa um sedã do Quaternius, duas peças de rua do Kenney e uma Terra noturna com dados do Natural Earth. A fase de assets finais aguarda o gate de desempenho em hardware.
- O SVG original da HTech Rastreamento foi aplicado à prévia. A variante em fundo escuro conserva o desenho e o ciano. A paleta segue a referência fornecida.
- Identidade visual provisória: azul-petróleo, neutros frios e um acento verde. Símbolo e wordmark dependem de aprovação.
- Sem câmera automática contínua nesta etapa; renderização sob demanda reduz trabalho quando a página está parada. detect-gpu/benchmarks ainda não integrados: tier inicial conservador e medição direta, sem prometer classificação validada.
- Sem domínio aprovado: canonical é omitido, sitemap fica sem URLs e indexação fica bloqueada. Textos jurídicos são pendências, não políticas finais.
- Inventário definitivo com hash/licença por asset e pipeline glTF/KTX2 permanecem para depois da aprovação do gate de desempenho.

## Validação e métricas

- `npm test`: 16 testes unitários aprovados para contato, validação de status e timeline/ZoomStack.
- `npm run check`: zero erros, warnings ou hints.
- Navegadores: 50 combinações de casos de site cobertas por rodadas/reexecuções direcionadas, nos três motores e formatos desktop/mobile, mais 2 testes de ciclo de vida no Chrome. Axe sem violações sérias/críticas nas rotas avaliadas; WebKit teve skip link corrigido e revalidado.
- `npm run build`: saída estática gerada e orçamento automático aprovado.
- `npm run build:prod`: falha esperada antes da geração de produção, listando 63 itens de conteúdo/aprovação e 25 arquivos provisórios.
- Medição local com Chrome 158 e Intel UHD Graphics 630, 1440 × 900, DPR 1: aproximadamente 60,1 FPS nas seis cenas; p95 de 16,7–16,8 ms. CPU 4×: 53,0–57,9 FPS; p95 de até 33,4 ms. São amostras curtas locais, não resultados de campo ou certificação de desempenho móvel.
- Resultados detalhados de navegador, acessibilidade, transferências e limitações estão em [PERFORMANCE.md](PERFORMANCE.md). As correções da revisão independente estão em [REVIEW.md](REVIEW.md).
- Android/iPhone físicos, navegadores embutidos, leitor de tela real, INP de campo e VRAM em MB não foram medidos. O gate 6 permanece pendente e a folga de 30% exigida pelo prompt não foi comprovada.
- Lighthouse final em mobile simulado, uma rodada por URL: Performance, Acessibilidade e Boas práticas 100 em `/`, `/planos/` e `/contato/`. LCP de 951–1.092 ms; CLS de até 0,00064. SEO 63 pelo bloqueio deliberado de indexação; LHCI termina com exit 1 por essa asserção. Não é medição de campo ou aprovação de hardware real.
- Limite do ambiente: disco C: chegou a cerca de 20 MB livres. Novos downloads e traces grandes foram evitados. A revisão automática rejeitou a exclusão das pastas geradas test-results/playwright-report com a resposta “blocked by policy”; a ação não foi contornada. Após encerrar o servidor de desenvolvimento, o espaço aumentou para cerca de 219 MB e permitiu a rodada Lighthouse.

## Capturas revisáveis

Onze progressos por formato em `docs/screenshots/chromium/` e `docs/screenshots/mobile/`; quadros adicionais e estatísticas ao lado. Os seis pôsteres e fallbacks são capturados da própria cena pelo script `npm run capture`, sem texto da interface incorporado.

As capturas PNG ficam preservadas nesta cópia local e fora do índice Git para evitar duplicar aproximadamente 8 MB quando o disco está no limite. Os scripts e estatísticas são versionados; capturas podem ser regeneradas pelos testes.

| Cena | Desktop | Mobile |
| --- | --- | --- |
| Dispositivo | [0%](screenshots/chromium/progress-00.png) | [0%](screenshots/mobile/progress-00.png) |
| Integração | [20%](screenshots/chromium/progress-02.png) | [20%](screenshots/mobile/progress-02.png) |
| Conexão | [40%](screenshots/chromium/progress-04.png) | [40%](screenshots/mobile/progress-04.png) |
| Mapa | [60%](screenshots/chromium/progress-06.png) | [60%](screenshots/mobile/progress-06.png) |
| Globo | [80%](screenshots/chromium/progress-08.png) | [80%](screenshots/mobile/progress-08.png) |
| Marca | [100%](screenshots/chromium/progress-10.png) | [100%](screenshots/mobile/progress-10.png) |

## Pendências e próximo passo

O ajuste local do mapa usa um ponto vermelho pulsante na ponta da rota verde, curvas mais suaves e quadras de tamanhos variados. A carroceria provisória teve o acabamento suavizado. O storyboard e os créditos registram as referências de modelos para futuras revisões. As métricas de Lighthouse e hardware acima correspondem à rodada anterior a esse ajuste.

Enviar os insumos listados em [PENDENCIAS.md](PENDENCIAS.md): identidade e fotos/dimensões, funcionalidades confirmadas, condições comerciais, contatos, domínio e documentos jurídicos. Medir em hardware e aparelhos reais antes de substituir os estudos por assets finais. Depois completar o pipeline geográfico/3D, repetir medições e testes no conteúdo aprovado e obter aprovação explícita antes de qualquer publicação.

Para abrir a cópia: `npm run dev`, depois `http://127.0.0.1:4321/`. Instruções completas e hospedagem futura estão no README.
