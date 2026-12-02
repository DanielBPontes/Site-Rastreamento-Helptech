# Decisões

- 2026-12-02: implementação na pasta atual, exclusivamente local, sem serviços externos obrigatórios ou deploy.
- Versões consultadas no registro e na documentação oficial, sem presumir versões pelo texto do prompt.
- Sem identidade fornecida: fundo #071318, matéria #26353e, texto #f2f4ed, secundário #aebdc3 e sinal #b5f36b. Paleta provisória, um único acento.
- Layout: cabeçalho discreto; palco 3D com conteúdo à esquerda e objeto à direita; narrativa e régua de capítulos; conversão em HTML. Mobile vertical e sem scroll suave em toque.
- Sem fotos, dimensões, Blender ou aprovação de modelos: protótipo procedural autoral; sem fidelidade prometida e sem indicação de instalação real.
- Sem contatos: CTAs levam à seção de contato e explicam configuração pendente. Não abrir número fictício nem anunciar lead enviado.
- Não instalar plugins ou mudar configuração global; usar bibliotecas locais e testes via scripts.

## Versões e segurança

- Node 24.14.0, npm 11.6.2, git 2.53.0. Blender e toktx não disponíveis no PATH; não necessários para o protótipo procedural.
- Astro 6.4.8 foi inicialmente instalado para seguir a major indicada. A auditoria encontrou 1 critical, 1 high e 1 low na árvore, com correções exigindo a major 7. Atualizado para Astro 7.4.14; `npm audit` passou a zero vulnerabilidades. Desvio necessário para cumprir a regra de segurança do próprio prompt.
- three 0.187.0, GSAP 3.15.1, Lenis 1.3.30, TypeScript 6.0.3, Tailwind e plugin Vite 4.3.5, detect-gpu 6.0.33, Mona Sans 5.3.0, Lucide Astro 1.86.0. Versões exatas e lockfile versionados.
- Playwright 1.65.2, axe 4.14.1, Vitest 5.1.2, Astro Check 0.9.12, LHCI 0.16.1 e sharp 0.35.6.

## Fronteira desta entrega local

- Gate de assets finais depende de medição em equipamento e celulares reais. Entrega avança até protótipo procedural executável, sem declarar V1 final ou esse gate aprovado. A estrutura comercial foi preparada para tornar a cópia local revisável, sem liberar produção.
- Mapa é fictício. A prévia combina peças modulares de rua do Kenney com o cenário existente. O globo usa contornos estilizados autorais, sem OSM, Natural Earth ou NASA. São Paulo é a posição conceitual do marcador (-46.63, -23.55), sem dado de cobertura ou cidade-base confirmada.
- A variante de comparação usa um carro provisório do Quaternius e duas peças de rua do Kenney, ambos CC0. Os GLB comprimidos e um atlas compartilhado somam 52.361 bytes. O parâmetro `?modelos=procedurais` recupera a versão anterior para comparação.
- Iluminação RoomEnvironment e shaders locais; sem modelos baixados ou recursos de CDN. Fallbacks capturados da própria cena serão gerados pelo pipeline.
- Em 02/12/2026, adotamos vermelho para distinguir a posição atual do traçado verde na cena do mapa. O halo pulsa lentamente com o mapa visível. Pausa, modo estático e movimento reduzido mostram o quadro fixo, e as demais cenas renderizam conforme a rolagem.
- Tiers provisórios usam limites conservadores e medição direta. detect-gpu está instalado, mas seus benchmarks ainda não foram incorporados; não há requisição externa e não se afirma classificação validada de GPU. Tier 3 não é habilitado nesta cópia.
- SEO sem domínio aprovado permanece noindex e robots bloqueado; sitemap não inventa domínio. Isso mantém pendente a pontuação SEO de produção.
- CSP permite estilos inline para transforms GSAP. Scripts executáveis ficam externos no mesmo domínio. Ao configurar webhook, liberar apenas a origem aprovada em connect-src nos exemplos de hospedagem.
