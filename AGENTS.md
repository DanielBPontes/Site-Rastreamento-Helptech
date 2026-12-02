# HelpTech Rastreamento — instruções do projeto

- Fonte do escopo: `prompt-helptech-rastreamento.md`. Trabalho autorizado somente local, sem deploy.
- Astro estático, TypeScript strict, Three.js WebGL2, GSAP/ScrollTrigger, Tailwind 4. Sem React ou serviços pagos obrigatórios.
- Consulte documentação oficial e registre versões reais disponíveis; não invente versões futuras.
- Texto comercial e institucional em `src/content/`, cada entrada com status `confirmado` ou `provisorio` e nota nas pendências.
- Não invente funcionalidades, preços, cobertura, contatos, certificações ou garantias. Sem destino configurado, não simule envio bem-sucedido.
- Modelos sem insumos são próprios e provisórios. Não mostrar posição real de instalação. Dados de demonstração levam Simulação ilustrativa. Globo não representa cobertura.
- Uma cena/renderizador e timeline mestra, scroll nativo, progresso reversível, capítulos, HTML inicial acessível, fallback e movimento reduzido.
- Neutros azul-petróleo, um acento de sinal, tipografia auto-hospedada, layout espaçoso. Sem CDN em runtime.
- `npm run build` aceita provisórios com aviso; `build:prod` deve bloquear provisórios e assets não aprovados.
- Manter docs/PROGRESS.md, DECISIONS.md, PENDENCIAS.md, STORYBOARD.md, PERFORMANCE.md e RELATORIO-V1.md. Não declarar gates de hardware/dispositivos não medidos como aprovados. Não avançar a assets finais após gate de desempenho reprovado.
- Testar compilação, funções puras, navegador e axe; registrar limitações reais. Módulos GPU com dispose, renderização interrompida fora da tela/aba oculta.
- Git por etapa coerente, sem segredos. Não publicar, contratar ou alterar configuração global de ferramentas.
