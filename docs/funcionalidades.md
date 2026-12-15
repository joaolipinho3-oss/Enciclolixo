# Funcionalidades

## Páginas

- `index.html`: catálogo Memeflix, com descrição, miniaturas e itens publicados
  por moderadores;
- `forms.html`: cadastro de usuários;
- `posts.html`: publicações da comunidade, categorias, comentários, curtidas e
  fila de moderação de mídias;
- `profile.html`: dados e posts da comunidade do usuário autenticado, com
  edição da foto de perfil, prévia e confirmação;
- `settings.html`: configurações e exclusão da própria conta;
- `terms.html`: termos do site.

## Conta e autenticação

- cadastro com senha armazenada em hash bcrypt;
- login e logout com cookie de sessão HttpOnly;
- restauração da sessão e dos dados do usuário autenticado;
- edição de nome e bio, atualização da foto de perfil pelo perfil ou pelas
  configurações e exclusão da própria conta;
- criação ou promoção automática do moderador root na inicialização, quando
  `USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD` estão configuradas.

## Posts, catálogo e interações

- usuários autenticados podem publicar posts da comunidade com título e
  descrição; a mídia é opcional;
- o formulário de publicação impede envios repetidos enquanto uma requisição
  está em andamento;
- autores podem editar e excluir seus próprios posts; moderadores também podem
  excluir posts da comunidade de outras pessoas;
- moderadores podem atribuir categorias aos posts da comunidade;
- o catálogo Memeflix recebe itens publicados por moderadores, sem título,
  comentários ou curtidas, e exibe somente mídias aprovadas;
- usuários autenticados podem visualizar e adicionar comentários; comentários
  não têm função de exclusão;
- curtidas podem ser adicionadas e removidas; a contagem e o estado da curtida
  do usuário são carregados nos posts.

## Mídia e moderação

- imagens e vídeos enviados às publicações são armazenados no Cloudinary, com
  limite de 50 MB por arquivo;
- usuários enviam mídias para posts próprios; moderadores podem enviar mídias
  aos itens de catálogo que publicam;
- fotos de perfil são armazenadas no Cloudinary e aceitam JPG, PNG ou WebP, até
  5 MB;
- moderadores podem aprovar ou rejeitar mídias pendentes; rejeitar remove a
  mídia, mas mantém o post;
- se a remoção de uma mídia rejeitada falhar, ela permanece na fila para uma
  nova tentativa;
- a API permite editar ou excluir mídias como moderador, mas esses controles
  ainda não estão disponíveis na interface.

## Limitações conhecidas

- a lixeira do catálogo aparece apenas visualmente para moderadores; a exclusão
  de itens do catálogo ainda não está funcional;
- comentários não podem ser excluídos pela interface ou pela API.

O plano de trabalho está em [roadmap.md](roadmap.md).
