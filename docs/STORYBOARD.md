# Storyboard do protótipo local

Todas as cenas usam a mesma cena Three.js e a mesma timeline pausada. O progresso de scroll avança e recua sem snap. Os modelos são provisórios. A variante local inclui o carro do Quaternius e ruas do Kenney com os créditos registrados em `CREDITS.md`.

| Cena | Progresso | Composição e transição | Conteúdo HTML |
| --- | --- | --- | --- |
| Dispositivo | 0–0,14 | Corpo estilizado de cantos arredondados. Enquadramento macro e luz de recorte. | Pequeno no tamanho. Gigante na proteção. |
| Integração simbólica | 0,14–0,32 | Carro genérico surge ao redor do mesmo núcleo, no centro geométrico. Estrutura por linhas. Nenhum local de instalação real. | Tecnologia integrada à sua segurança. |
| Conectividade | 0,32–0,46 | Câmera orbita o veículo e o núcleo emite sinal. Leituras sem especificações numéricas. | Seu veículo. Conectado a você. |
| Território | 0,46–0,68 | O carro dá lugar ao marcador vermelho. A rota fictícia em verde se revela em curvas enquanto o ponto acompanha a ponta do traçado e pulsa a cada 1,65 s. No modo estático, o quadro mostra o ponto e a rota com o halo fixo. | Saiba onde está. Onde esteve. Para onde vai. |
| Planeta | 0,68–0,86 | Crossfade alinhado de território para esfera. Globo é uma metáfora, sem arcos internacionais nem promessa mundial. | Distância não precisa significar falta de controle. |
| Marca e contato | 0,86–1 | Globo recua; sinal se condensa em marca provisória em HTML. Abaixo, estrutura comercial estática. | HelpTech Rastreamento. Conectado ao que importa. |

## Enquadramento

Desktop: palco de cerca de 700svh; texto à esquerda, objeto à direita, capítulos no rodapé do palco. Mobile: cerca de 450svh, objeto acima e texto abaixo, distância de câmera maior e rolagem nativa. Sobreposições na fronteira devem ocupar entre 2% e 4% do progresso.

## Validação prevista

Capturar 0,0 a 1,0 em passos de 0,1 nos dois formatos. Percorrer com scroll real em ambos os sentidos. Testar tier 0, ausência de WebGL, movimento reduzido e contexto perdido. Os assets OSM, Natural Earth, NASA Black Marble e Blender são fase posterior, dependente de aprovação do gate de desempenho em hardware.
