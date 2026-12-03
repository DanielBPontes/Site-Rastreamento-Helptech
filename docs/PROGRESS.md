# Progresso

## Ambiente e escopo
- Prompt original preservado; aplicação autorizada em cópia local, sem publicação.
- Node 24.14.0, npm 11.6.2 e git 2.53.0 disponíveis.
- Sem arquivos de briefing fornecidos. Conteúdo e identidade dependentes de aprovação serão provisórios.
- AGENTS.md e CLAUDE.md criados antes da implementação.

## Gates e evidências

1. **Ambiente — passou.** Servidor local responde HTTP 200. Node, npm, git e Chrome presentes. Blender/toktx ausentes no PATH, registrados, sem necessidade para primitivas. Não houve publicação.
2. **Pesquisa — passou.** Docs oficiais consultadas e divergências em RESEARCH/DECISIONS. Astro atualizado a 7.4.14 por alertas da série 6. TypeScript 6 preservado. Auditoria posterior com zero vulnerabilidades.
3. **Arquitetura e tokens — passou no escopo local.** Design system, fonte variável WOFF2 local, conteúdo com status, páginas estáticas e formulário configurável. Nove rotas verificadas com axe, sem violações sérias/críticas nos três motores. Não equivale a auditoria humana completa de acessibilidade.
4. **Storyboard — passou.** Seis faixas declarativas, faixas de câmera/composição e ZoomStack logarítmico em código e documentação.
5. **Protótipo procedural/greybox — passou no escopo de emulação local.** Seis cenas, scroll reversível, capítulos/deep links, uma timeline/renderizador, fallback, modo reduzido e API determinística. Chrome, Firefox e WebKit verificados. Capturas desktop/mobile nos 11 progressos em docs/screenshots; sequência completa revisada em folhas de contato e quadros individuais. Modelos são estudos autorais provisórios.
6. **Desempenho — pendente em hardware real de referência.** Intel UHD 630 local: aproximadamente 60,1 FPS nas seis cenas; CPU 4×: 53,0–57,9 FPS. Lighthouse final, uma rodada por URL: Performance/Acessibilidade/Boas práticas 100 nas três páginas; SEO 63 pelo noindex da prévia. Android/iPhone não medidos e folga de 30% não comprovada. Este gate não está aprovado. Assets finais e V1 de produção não foram liberados.

## Estrutura preparada para revisão local

- Nove páginas, conteúdo comercial centralizado, perguntas, formulário e adaptadores webhook/WhatsApp. Sem destino configurado, nenhum dado é enviado.
- Build estático de prévia passou. Build de produção bloqueia os itens e assets provisórios conforme esperado.
- Testes unitários atuais: 16 aprovados (contato, status de conteúdo, timeline/ZoomStack). Astro Check sem erros, warnings ou hints.
- A barra inferior ganhou uma faixa própria. Foram verificadas 14 dimensões de tela no Chrome para texto, legenda e controles, incluindo 320×480, 568×320 e 768×500. Os testes de rolagem manual, pausa e movimento reduzido passaram. O axe aprovou a página inicial no teste de navegação e encontrou um problema de contraste já presente no aviso de `/privacidade/`.
- A rolagem automática passou a funcionar com quadros estáticos durante o carregamento ou na ausência de WebGL. Em Chrome com WebGL desativado e toque emulado, começou em 5,03 s com o pôster ainda pendente. A página Empresas foi verificada em quatro larguras, com axe em desktop e mobile simulados e acesso ao formulário no perfil Empresa.
- Revisão independente levou a correções de BFCache, leitura sem JavaScript, troca dinâmica de movimento reduzido, links de capítulos e enquadramento do fallback após resize.
- A estrutura comercial foi preparada como parte da cópia revisável; não equivale a avançar para modelos, dados geográficos ou produção finais após o gate pendente.

## Validação final da cópia

- PERFORMANCE/RELATORIO-V1/REVIEW consolidados, com medições e limites explícitos.
- Pôsteres AVIF/WebP capturados do próprio canvas final, sem textos da interface incorporados, em desktop e mobile.
- 50 combinações de casos de site cobertas por rodadas e reexecuções direcionadas (Chrome 30, Firefox 10, WebKit 10), além de 2 testes de ciclo de vida no Chrome. Não se afirma uma única execução integral sem falhas históricas.
- Capítulos medidos em 44 × 44 px no mobile, sem overflow. WebKit exigiu tabindex="0" explícito no skip link; teste original passou após a correção.
- Lighthouse executado após o espaço livre aumentar com o encerramento do servidor. Relatórios em docs/lighthouse e resumo em lighthouse-summary.json. Nomes acessíveis da marca/capítulos corrigidos após achado dessa medição.
- Trace completo, leitor de tela e aparelhos reais continuam não verificados. Disco C: chegou a aproximadamente 20 MB livres; limpeza de relatórios temporários foi rejeitada automaticamente e não contornada.

## Ajuste visual do mapa

- O ponto vermelho segue a ponta da rota verde suavizada. As quadras ganharam tamanhos variados e a carroceria recebeu arestas mais suaves.
- O navegador local validou ida e volta da rota, pulso com o scroll parado, pausa, parada do pulso fora do mapa e pôster correto ao ativar movimento reduzido.
- Os quadros WebGL de integração, conexão e mapa foram regenerados em desktop e mobile. As referências de modelos estão em `CREDITS.md`.

- A variante local incorpora o carro `NormalCar1` do Quaternius e dois módulos de rua do Kenney. O traçado verde segue o centro das ruas e o ponto vermelho conserva o pulso. O mapa reutiliza as peças em dois lotes, com textura compartilhada. `?modelos=procedurais` abre a comparação.
- O build estático foi servido no Wi-Fi interno em `192.168.87.80:4173`. A regra ativa do Windows permite TCP 4173 para a sub-rede `192.168.87.0/24`, com programa, IP e interface delimitados. HTTP e WebGL foram verificados a partir do computador que hospeda a prévia pelo IP de rede. Acesso a partir de outro dispositivo ainda não foi medido.

## Revisão do carro e do globo

- O usuário confirmou o acesso à prévia pela rede. O sedã deu lugar a um SUV do Quaternius. O globo agora mostra a Terra noturna com costas do Natural Earth e luzes estilizadas. As transições, o traçado verde e o ponto vermelho foram preservados.
- O disco C: ficou sem espaço. O novo build estático foi validado em `D:/HelpTech-Preview-Temp/suv-globe` e passou a servir a mesma porta interna. O build anterior ficou em `D:/HelpTech-Preview-Temp/build-anterior`.

## Marca e comparação dos carros

- A logo oficial da plataforma entra no final da animação e no cabeçalho. O palco usa azul-marinho e ciano. As páginas de conteúdo usam branco e azul claro.
- Testados SUV e sedã do Quaternius e hatchback de Kay Lousberg no mesmo enquadramento da animação. O sedã foi selecionado, com 40.081 bytes de transferência em gzip. O build preserva o globo e o mapa com linha verde e pulso vermelho.
- Testados final da animação, 3 rotas com axe, modo estático e ciclos de scroll no Chrome desktop e mobile emulado. A prévia atual na porta 4173 serve `D:/HelpTech-Preview-Temp/brand-lan`.
