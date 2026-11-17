# Funcionalidades

## Páginas

- `index.html`: catálogo Memeflix com miniaturas, descrições e publicação
  exclusiva para moderadores;
- `forms.html`: cadastro;
- `posts.html`: posts da comunidade com título, descrição, mídia opcional,
  comentários e curtidas;
- `profile.html`: dados e posts disponíveis do perfil;
- `settings.html`: nome, foto e exclusão da conta;
- `terms.html`: termos do site.

## Conta e autenticação

- cadastro com senha armazenada em hash bcrypt;
- login e logout usando cookie de sessão HttpOnly;
- restauração dos dados do usuário autenticado;
- edição de nome e bio, troca da foto e exclusão da própria conta;
- criação ou promoção automática do moderador root no início do servidor,
  quando as três variáveis `USER_ROOT`, `USER_ROOT_EMAIL` e
  `USER_ROOT_PASSWORD` estão configuradas.

## Posts e interações

- usuários autenticados podem publicar posts da comunidade;
- moderadores podem publicar na comunidade e adicionar itens ao catálogo;
- o catálogo Memeflix mostra itens de moderadores com mídia aprovada, sem
  título, comentários ou curtidas;
- comentários autenticados e curtidas podem ser criados e removidos pela API e
  pela interface;
- edição e exclusão de posts próprios estão disponíveis pela API, mas ainda não
  estão conectadas aos controles da interface.

## Mídia e moderação

- upload de imagens e vídeos para o Cloudinary, com limite de 50 MB;
- upload de mídia associado a uma publicação própria;
- aprovação de mídia pendente por um moderador;
- edição e exclusão de mídia pela API, com remoção do arquivo anterior do
  Cloudinary;
- posts da comunidade servidos por `/posts`, com mídias aprovadas quando
  existirem; catálogo servido por `/catalog`.

## Limitações conhecidas

- a interface ainda não apresenta erros de comentários e curtidas em todos os
  fluxos;
- os controles de edição e exclusão de posts e mídias ainda não estão ligados
  às respectivas rotas;
- o estado inicial de curtidas não é carregado nos cards;
- o perfil ainda contém texto e foto de exemplo e não lista posts que não
  aparecem no feed público.

O plano de trabalho está em [roadmap.md](roadmap.md).
