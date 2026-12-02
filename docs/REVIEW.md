# Revisão independente da cópia local

## Achados corrigidos

- Retorno pelo histórico: preservar engine em pagehide persistido e atualizar tamanho/renderização em pageshow de BFCache.
- Sem JavaScript: remover aria-hidden inicial das cenas; o aprimoramento passa a controlar a acessibilidade depois de montar.
- Troca de movimento reduzido: destruir/recriar Lenis conforme preferência e tipo de ponteiro.
- Capítulos: resolver hash inicial e hashchange na mesma faixa da timeline.
- Fallback: atualizar pôster no breakpoint sem depender de mudança de cena; dimensionar o img interno do picture.
- Fonte única: consentimento, mensagem inicial do lead, wordmark e CTA final transferidos ao JSON com status.
- Identidade e geometrias autorais listadas em assetApprovals, ainda provisórias.
- Alvos de capítulos no mobile aumentados para 44 × 44 px; link de pular continua como primeiro foco da página.
- WebKit pulava links implícitos na navegação por Tab. tabindex="0" explícito no skip link mantém o primeiro foco como exigido; comportamento reproduzido antes da correção.
- Lighthouse identificou que os nomes acessíveis não continham exatamente a marca visível e os números 01–06. O link da marca agora deriva o nome do conteúdo e os capítulos incluem a numeração visível; o audit passou após a correção.

## Limite conhecido

O bloqueio atual verifica status do conteúdo, aprovações declaradas e a presença de arquivos em provisional. A fase de assets finais deverá introduzir inventário com hash/origem/licença/existência para cada arquivo incorporado. A aprovação dos estudos atuais segue pendente; não há liberação de produção.

Revisão estática não substitui testes de navegador, desempenho ou leitor de tela real. Resultados dinâmicos constam em PERFORMANCE e RELATORIO-V1.
