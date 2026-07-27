# Roteiro de Estudo — Enciclolixo/Memeflix

Este guia não tem código pronto de propósito. A ideia é você estudar cada conceito, entender o "porquê" do bug, e escrever a correção com as próprias mãos. Vá na ordem — os bugs de front-end são mais rápidos de resolver e vão te dar confiança antes de partir pro back-end.

<<<<<<< HEAD
### Implementando a API
=======
---

## Parte 1 — Corrigindo os bugs

### Bug 1: botão "👁️Comentários" não funciona (`createCommentSection` não existe)

**Sintoma:** ao clicar, o console mostra algo como `createCommentSection is not defined`.

**O que estudar:**
- Diferença entre *declarar* uma função e *chamar* uma função em JavaScript.
- Escopo de funções (por que uma função só pode ser chamada se existir com aquele nome exato no arquivo).

**Perguntas pra você investigar:**
- Existe alguma função no `script.js` que já faz (ou quase faz) o que você quer — criar um campo de texto dentro da seção de comentários?
- Ela está sendo chamada em algum `addEventListener`? Em qual botão?
- O nome da função que é chamada no clique de "👁️Comentários" é igual ao nome de alguma função declarada no arquivo?

**Recurso:** MDN — "Functions" (developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions).

---

### Bug 2: `commentSection.createElement is not a function`

**Sintoma:** ao tentar criar o campo de comentário, o console acusa esse erro.

**O que estudar:**
- A API do DOM: qual objeto é responsável por *criar* elementos novos (dica: não é qualquer elemento HTML, é um objeto específico e único na página).
- Diferença entre `document` (representa a página inteira) e um elemento específico como uma `<div>`.

**Pergunta pra você investigar:**
- No seu código, você está chamando `.createElement()` a partir de uma variável que aponta pra uma `<div>`. Existe algum outro objeto no JavaScript que tem esse método de verdade?

**Recurso:** MDN — `Document.createElement()`.

---

### Bug 3: senha aparece em texto puro no formulário de cadastro

**Sintoma:** ao digitar a senha em `forms.html`, ela aparece legível, não escondida com pontinhos.

**O que estudar:**
- Tipos de `<input>` em HTML e o que cada `type` faz visualmente.

**Pergunta pra você investigar:**
- Qual atributo do `<input>` controla se o texto digitado aparece oculto?
- Olhando os outros inputs do formulário (nome, email), você percebe algum padrão de como o `type` muda o comportamento do campo?

**Recurso:** MDN — `<input type="password">`.

---

### Bug 4: seção de comentários do Post 3 quebra o layout

**Sintoma:** o terceiro post em `posts.html` se comporta diferente dos outros dois — a estrutura parece "vazar" pro resto da página.

**O que estudar:**
- HTML bem formado: toda tag aberta precisa ser fechada, e tags precisam estar aninhadas corretamente.
- Como usar o DevTools (aba *Elements*) pra comparar a estrutura de dois elementos parecidos.

**Como investigar:**
- Abra o DevTools no post 1 e no post 3, olhe a árvore de elementos (`Elements`) de cada `comment-section` lado a lado. Conte quantas tags de abertura e fechamento cada um tem.
- Ferramenta extra: valide o HTML em validator.w3.org — ele aponta exatamente a linha com a tag não fechada.

---

### Bug 5: a sidebar fixa cobre o conteúdo principal

**Sintoma:** em telas largas, o menu lateral (`.side-nav`) fica por cima do conteúdo dos cards.

**O que estudar:**
- `position: fixed` no CSS: o elemento sai do fluxo normal da página, então os outros elementos "não sabem" que ele existe e não abrem espaço automaticamente.
- Como compensar isso manualmente (existe uma técnica comum envolvendo margin ou padding no elemento vizinho).

**Pergunta pra você investigar:**
- Olhe o `styles.css` — existe uma classe chamada `.main-wrapper` com uma propriedade que parece ter sido criada exatamente pra resolver esse problema. Ela está sendo usada em algum elemento do `index.html`?

**Recurso:** MDN — CSS `position` (seção sobre `fixed`).

---

### Bugs extras de CSS pra você caçar sozinho

Abra o DevTools, aba **Styles**, e procure por propriedades riscadas (isso significa que o navegador não entendeu o valor):
- Uma propriedade `transform` que usa uma sintaxe errada pra mover um elemento no eixo vertical.
- Uma propriedade `align-items` com um valor que não existe nessa propriedade (esse valor existe em `text-align`, mas não em `align-items`).

**Recurso:** MDN — `transform` e `align-items`, pra comparar os valores válidos.

---

## Parte 2 — Implementando a API
>>>>>>> 7d2ee90 (	new file:   roteiro-de-estudo-enciclolixo.md)

Seu `api.js` hoje só sobe um servidor Express vazio — ele "escuta" a porta 3000 mas não sabe responder a nenhuma requisição. Isso explica por que o `fetch('/api/posts', ...)` no `script.js` não funciona: não existe rota pra receber.

### Passo 1 — Entenda o que já existe

Estude o que essas duas linhas já fazem por você:
- `express()` — cria a aplicação.
- `app.use(express.json())` — middleware que permite ler `req.body` quando o corpo da requisição é JSON (essencial pro seu POST de posts funcionar).

### Passo 2 — Aprenda roteamento no Express

**Conceitos-chave:**
- Rota = combinação de **método HTTP** (GET, POST, PUT, DELETE) + **caminho** (ex: `/api/posts`).
- `req` (requisição recebida) e `res` (resposta que você envia de volta).
- `req.body` — onde os dados enviados pelo `fetch` do front-end aparecem no back-end.

**Pergunta pra você investigar:**
- Olhando o `fetch` no `script.js`, qual método HTTP e qual caminho ele usa? Que dados ele envia no `body`? Que rota, no Express, precisa existir pra receber exatamente isso?

**Recurso:** guia oficial do Express — expressjs.com/en/guide/routing.html

### Passo 3 — Armazenamento simples antes de banco de dados

Pra uma primeira versão, você não precisa de banco de dados. Estude como guardar dados temporariamente em uma estrutura na memória do próprio servidor (ela existe enquanto o servidor está rodando e reseta quando ele reinicia).

**Pergunta:**
- Que estrutura de dados do JavaScript é boa pra guardar uma lista de posts, onde cada post tem título, descrição, e talvez um id?

### Passo 4 — Rota de criação (POST) e de listagem (GET)

Depois de criar a rota que recebe um novo post, pense no próximo passo natural: como o front-end vai *mostrar* os posts que estão salvos no servidor, em vez dos posts fixos que já estão escritos direto no `posts.html`?

**Conceitos pra estudar:**
- Rota GET que devolve uma lista em formato JSON (`res.json(...)`).
- No front-end: fazer um `fetch` GET quando a página carrega, e usar `document.createElement` + `appendChild` pra montar os posts dinamicamente (mesma técnica do Bug 2!).

### Passo 5 — Login e cadastro (`forms.html`)

Isso é mais avançado, estude na seguinte ordem:
1. Rota POST `/api/register` que recebe nome, email e senha.
2. **Nunca guarde a senha em texto puro** — pesquise sobre hashing de senha e a biblioteca `bcrypt`. Entenda a diferença entre *criptografar* (reversível) e *hashear* (uma via só).
3. Rota POST `/api/login` que confere email + senha.
4. Depois de autenticar, como o servidor "lembra" que aquele usuário está logado nas próximas requisições? Pesquise sobre **sessões** (cookies) vs **tokens** (JWT) — são dois caminhos diferentes, comece entendendo sessões, é mais simples.

### Passo 6 — Testando sem depender do front-end

Antes de conectar tudo ao HTML, teste suas rotas isoladamente com uma ferramenta como Postman, Insomnia ou a extensão Thunder Client (VS Code). Isso separa "meu back-end tem bug" de "minha conexão front↔back tem bug" — facilita MUITO achar onde está o problema.

### Passo 7 — CORS (só se front e back rodarem em portas diferentes)

Se você abrir o HTML direto no navegador (`file://` ou Live Server em uma porta) e o Express rodar na porta 3000, o navegador pode bloquear a requisição por política de segurança. Pesquise "CORS Express middleware" quando esse erro aparecer no console — não precisa estudar isso antes, só quando o erro surgir.

<<<<<<< HEAD
## Parte 3 — Login sem banco de dados + conectar Perfil ↔ Posts

Objetivo: alguém se cadastra e loga pelo `forms.html`, e essa informação passa a "existir" também em `index.html` (sidebar: `#profileName`, `#profileEmail`, `#profileAccount`, `#logoutButton`) e em `posts.html` (saber quem está logado pra, no futuro, associar posts a um autor real).

Sem banco de dados por enquanto: os dados dos usuários vivem só na memória do servidor (um array), então tudo é apagado quando o `node api.js` reinicia — isso é esperado nessa fase, não é bug.

### Etapa 1 — Modelar o usuário sem banco

**Conceito:** como representar um "usuário" como um objeto JavaScript simples (nome, email, senha, um id) e guardar vários deles numa lista, na memória do servidor.

**Exercício (fora do código, no papel ou num comentário):** desenhe o formato exato desse objeto. Pense: por que você nunca deveria guardar a senha exatamente como a pessoa digitou?

**Estudar:** conceito de hashing (não é a mesma coisa que criptografia — pesquise a diferença). Pra essa fase inicial, pode simular com algo simples, mas já vale entender por que, no futuro, isso vira `bcrypt`.

---

### Etapa 2 — Rotas de cadastro e login

**Conceito:** `POST /api/register` (cria o usuário) e `POST /api/login` (confere email + senha contra a lista).

**Exercício direto no projeto:** hoje o botão "Enviar meus dados" do `forms.html` (`id="sendProfileEmailForm"`) não tem nenhum `addEventListener` no `script.js`. Antes de pensar na rota, pergunte-se: que dados esse formulário precisa capturar (`nome`, `email`, `senha`) e como pegar o valor de cada `<input>` em JavaScript no momento do clique?

**Pergunta:** o mesmo formulário serve pra cadastro E login, ou você vai precisar de dois modos/telas diferentes? Como o usuário vai indicar qual ação ele quer fazer?

---

### Etapa 3 — Sessão: como o servidor "lembra" quem está logado

**Conceito:** depois de um login válido, o servidor guarda algo em `req.session` (ex: o id do usuário) e o navegador passa a mandar um cookie de sessão em toda requisição seguinte — é assim que a "lembrança" acontece sem re-enviar a senha toda hora.

**Exercício:** depois de estudar `express-session`, pense em qual rota nova o front-end vai precisar chamar sempre que uma página carrega, pra perguntar ao servidor "quem está logado agora?" (uma convenção comum é `GET /api/me`).

---

### Etapa 4 — Atualizando o `index.html` com o estado de login

**Conceito:** ao carregar a página, disparar um `fetch` pra essa rota de "quem sou eu" e, com a resposta, trocar o conteúdo de `#profileName`/`#profileEmail`/`#profileAccount` (hoje fixos como "Convidado") e mostrar o `#logoutButton` (hoje `display:none`).

**Pergunta pra você investigar:** existe um evento do JavaScript que dispara assim que o HTML termina de carregar, antes mesmo de imagens/vídeos? Isso importa pra saber ONDE colocar esse `fetch` no `script.js`.

**Estudar:** `DOMContentLoaded`, manipulação de `textContent` de elementos já existentes no HTML (você já praticou isso nos comentários — é a mesma ideia).

---

### Etapa 5 — Logout

**Conceito:** destruir a sessão no servidor quando o usuário clica em "Sair" — existe um método do `req.session` feito exatamente pra isso.

**Exercício:** ligue os dois botões `#logoutButton` (um existe em `index.html`, outro em `forms.html`) a uma rota `POST /api/logout`, e depois de deslogar, atualize a tela (esconder o botão de novo, voltar pra "Convidado").

---

### Etapa 6 — Conectando `posts.html` ao usuário logado

**Conceito:** reaproveitar a mesma rota `GET /api/me` no `posts.html` pra saber quem está navegando.

**Exercício de raciocínio:** quando um post novo for criado (lembra do `fetch('/api/posts', ...)` que já existe no `script.js`?), o nome do autor deveria vir de um campo de texto digitado à mão, ou do usuário que está logado na sessão? Por que uma dessas opções é mais segura que a outra?

**Pergunta:** o botão "Criar Post +" da sidebar (`class="create-post"`) ainda não faz nada. O que deveria acontecer se alguém clicar nele sem estar logado?

---

### Etapa 7 — Protegendo rotas (nível intermediário, deixe por último)

**Conceito:** um middleware do Express é uma função que roda *antes* da rota final e decide se deixa a requisição continuar. Você pode escrever um middleware que verifica `req.session` e bloqueia o acesso caso não exista.

**Exercício:** escreva em português, como um fluxograma ou pseudocódigo, a lógica desse middleware, antes de tentar escrevê-lo em JavaScript. Em que rotas do seu projeto isso faria sentido aplicar (dica: criar post, talvez não em listar posts)?

---

### Ordem sugerida desta parte

1. Modelar o usuário (Etapa 1)
2. Cadastro (Etapa 2)
3. Login + sessão (Etapas 2 e 3)
4. Rota "quem sou eu" (Etapa 3)
5. Atualizar sidebar do `index.html` (Etapa 4)
6. Logout (Etapa 5)
7. Conectar `posts.html` (Etapa 6)
8. Proteção de rotas (Etapa 7) — só depois de tudo acima funcionar

Teste cada rota isolada no Postman/Insomnia/Thunder Client antes de plugar no front-end — isso separa "meu back-end tá certo" de "minha conexão front↔back tá certa".

### Evoluções futuras (não faça agora, só tenha em mente)

- Trocar o array em memória por um banco real — SQLite é o degrau mais simples antes de um Postgres/MongoDB.
- Trocar a simulação de hash por `bcrypt` de verdade.
- Sessões que sobrevivem a reinícios do servidor (guardadas em arquivo ou banco, não só em memória).

---

## Referências pra estudar (conceitos usados nesta parte)

Sem vídeos verificados no momento desta pesquisa — prefiro te indicar fontes que consegui confirmar de verdade a inventar um link de vídeo que pode não existir mais. Esses artigos e documentações cobrem exatamente os conceitos das Etapas 1 a 5:
=======
---

## Ordem sugerida de execução

1. Bugs 3, 4, 5 e os de CSS (rápidos, você já sabe onde olhar).
2. Bug 1 e 2 (comentários) — juntos, porque um depende do outro.
3. API: rota POST de posts + rota GET de posts + conectar no front-end.
4. API: cadastro e login.

Vá testando no navegador a cada mudança pequena — não tente corrigir tudo de uma vez. Se travar em algum ponto específico, me chama e eu te ajudo a entender só aquele pedaço (ainda sem te dar o código pronto, a menos que você peça o contrário).
>>>>>>> 7d2ee90 (	new file:   roteiro-de-estudo-enciclolixo.md)
