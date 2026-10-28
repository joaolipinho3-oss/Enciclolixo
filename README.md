# Roteiro de Estudo — Enciclolixo/Memeflix

Este guia não tem código pronto de propósito. A ideia é você estudar cada conceito, entender o "porquê" do bug, e escrever a correção com as próprias mãos. Vá na ordem — os bugs de front-end são mais rápidos de resolver e vão te dar confiança antes de partir pro back-end.

### Implementando a API

Seu `api.js` hoje só sobe um servidor Express vazio — ele "escuta" a porta 3000 mas não sabe responder a nenhuma requisição. Isso explica por que o `fetch('/api/posts', ...)` no `script.js` não funciona: não existe rota pra receber.

### Passo 1 — Entenda o que já existe

Estude o que essas duas linhas já fazem por você:
- `express()` — cria a aplicação.
- `app.use(express.json())` — middleware que permite ler `req.body` quando o corpo da requisição é JSON (essencial pro seu POST de posts funcionar).
- [x] PASSO EXECUTADO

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

## Parte 3 — Login sem banco de dados + conectar Perfil ↔ Posts

Objetivo: alguém se cadastra e loga pelo `forms.html`, e essa informação passa a "existir" também em `index.html` (sidebar: `#profileName`, `#profileEmail`, `#profileAccount`, `#logoutButton`) e em `posts.html` (saber quem está logado pra, no futuro, associar posts a um autor real).

Sem banco de dados por enquanto: os dados dos usuários vivem só na memória do servidor (um array), então tudo é apagado quando o `node application.js` reinicia — isso é esperado nessa fase, não é bug.

### Etapa 1 — Modelar o usuário sem banco

**Conceito:** como representar um "usuário" como um objeto JavaScript simples (nome, email, senha, um id) e guardar vários deles numa lista, na memória do servidor. 

Exemplo:

```JavaScript
const usuario = {
    "id": 1,
    "Nome": "nome",
    "Email":"email",
    "Senha": "hashSenha"
    } 
```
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

### Antes de partir pro backend.

Antes de criar uma API, vale conseguir fazer coisas como:

Vá testando no navegador a cada mudança pequena — não tente corrigir tudo de uma vez. Se travar em algum ponto específico, me chama e eu te ajudo a entender só aquele pedaço (ainda sem te dar o código pronto, a menos que você peça o contrário).

- Curtir
- Comentar
- Criar um post na tela
- Abrir menus
- Mostrar mensagens
- Validar formulários

Mesmo que tudo seja temporário.
