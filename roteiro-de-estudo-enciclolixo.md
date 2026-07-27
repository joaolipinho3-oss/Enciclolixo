# Roteiro de Estudo — Enciclolixo/Memeflix

Este guia não tem código pronto de propósito. A ideia é você estudar cada conceito, entender o "porquê" do bug, e escrever a correção com as próprias mãos. Vá na ordem — os bugs de front-end são mais rápidos de resolver e vão te dar confiança antes de partir pro back-end.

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

---

## Ordem sugerida de execução

1. Bugs 3, 4, 5 e os de CSS (rápidos, você já sabe onde olhar).
2. Bug 1 e 2 (comentários) — juntos, porque um depende do outro.
3. API: rota POST de posts + rota GET de posts + conectar no front-end.
4. API: cadastro e login.

Vá testando no navegador a cada mudança pequena — não tente corrigir tudo de uma vez. Se travar em algum ponto específico, me chama e eu te ajudo a entender só aquele pedaço (ainda sem te dar o código pronto, a menos que você peça o contrário).
