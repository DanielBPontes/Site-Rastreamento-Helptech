# Storyboard do protótipo local

Todas as cenas usam a mesma cena Three.js e a mesma timeline pausada. O progresso de scroll avança e recua sem snap. Os modelos são provisórios. A variante local inclui o carro do Quaternius e ruas do Kenney com os créditos registrados em `CREDITS.md`.

| Cena | Progresso | Composição e transição | Conteúdo HTML |
| --- | --- | --- | --- |
| Dispositivo | 0–0,14 | Corpo estilizado de cantos arredondados. Enquadramento macro e luz de recorte. | Pequeno no tamanho. Gigante na proteção. |
| Integração simbólica | 0,14–0,32 | A carroceria translúcida surge ao redor do mesmo núcleo, no centro geométrico, e ganha opacidade. Nenhum local de instalação real. | Tecnologia integrada à sua segurança. |
| Conectividade | 0,32–0,46 | Câmera orbita o veículo e o núcleo emite sinal. Leituras sem especificações numéricas. | Seu veículo. Conectado a você. |
| Território | 0,46–0,68 | O carro dá lugar ao marcador vermelho. A rota fictícia em verde se revela em curvas enquanto o ponto acompanha a ponta do traçado e pulsa a cada 1,65 s. No modo estático, o quadro mostra o ponto e a rota com o halo fixo. | Saiba onde está. Onde esteve. Para onde vai. |
| Planeta | 0,68–0,86 | O mapa dá lugar à Terra noturna, com costas do Natural Earth e luzes de cidades estilizadas. O globo funciona como metáfora e não indica cobertura. | Distância não precisa significar falta de controle. |
| Marca e contato | 0,86–1 | O globo recua e revela o SVG da HTech em um plano da cena, com contraste para o fundo marinho. Abaixo, estrutura comercial estática. | HTech Rastreamento. Conectado ao que importa. |

## Enquadramento

Desktop: palco de cerca de 700svh, com texto à esquerda e objeto à direita. Mobile: cerca de 450svh, com objeto acima do texto e câmera mais distante. O rodapé dos capítulos ocupa uma faixa própria e pode quebrar em duas linhas nas telas estreitas. A sobreposição intencional entre cenas ocupa de 2% a 4% do progresso.

Na entrada pelo topo, a experiência começa assim que a página é inicializada e avança por 15 segundos até a última cena usando a rolagem nativa. A reprodução funciona com a cena 3D e com os quadros estáticos, inclusive durante o carregamento do 3D. O botão de pausa permite pausar e retomar. A rolagem manual encerra a reprodução automática. Links diretos e movimento reduzido preservam o controle manual desde o início.

## Validação prevista

Capturar 0,0 a 1,0 em passos de 0,1 nos dois formatos. Percorrer com scroll real em ambos os sentidos. Testar tier 0, ausência de WebGL, movimento reduzido e contexto perdido. A fase final de assets depende do gate de desempenho em hardware.
