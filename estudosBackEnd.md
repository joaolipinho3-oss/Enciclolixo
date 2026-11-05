- `JSON.parse(texto)`: transforma texto JSON em valor JavaScript. O texto inválido gera erro.

```js
const pessoa = { nome: "Lia", idade: 20 };
const texto = JSON.stringify(pessoa);
const copia = JSON.parse(texto);
```

**Exercícios**

1. Transforme um array de objetos em texto JSON.
2. Converta esse texto de volta para JavaScript e mostre um campo.
3. Teste o que acontece ao tentar converter um JSON inválido e trate o erro.

## 5. Promises, `async` e `await`

Uma **Promise** representa um resultado que ficará disponível no futuro: pode ser resolvida ou rejeitada. `async` marca uma função que retorna uma Promise. Dentro dela, `await` espera o resultado sem bloquear o restante do programa. Use `try...catch` para tratar rejeições.

```js
async function carregarDados() {
  try {
    const resposta = await fetch("https://jsonplaceholder.typicode.com/posts/1");
    if (!resposta.ok) throw new Error("A requisição falhou");

    const post = await resposta.json();
    console.log(post.title);
  } catch (erro) {
    console.error("Não foi possível carregar os dados:", erro.message);
  }
}

carregarDados();
```

**Exercícios**

1. Crie uma Promise que resolva uma mensagem após um `setTimeout`.
2. Crie uma Promise que rejeite e trate o erro com `try...catch`.
3. Faça uma requisição com `fetch`, confira `resposta.ok` e leia o JSON.
4. Mostre uma mensagem de carregamento antes da requisição e remova-a ao terminar.

## 6. Backend com Express e conexão com o front-end

O projeto já usa Express, `express.json()` e CORS em `server/src/api.js`. Antes de alterar o servidor, entenda essas partes e observe o formato dos dados da rota existente. Uma rota combina um método HTTP com um caminho:

- `GET`: consultar dados.
- `POST`: enviar ou criar dados.
- `PUT`/`PATCH`: atualizar dados.
- `DELETE`: remover dados.

No Express, `req` representa a requisição e `res` é usado para enviar a resposta. Dados JSON enviados por `POST` ficam em `req.body` quando `express.json()` está ativo. Uma rota pode ser assíncrona e usar `await` para consultar o banco.

**Prática em etapas**

1. Teste a rota `GET` existente no navegador ou numa ferramenta de requisições.
2. Crie uma rota `GET` que devolva uma lista de itens em JSON.
3. Crie uma rota `POST` que valide os dados recebidos antes de responder. Teste o caso válido e um inválido.
4. No front-end, use `fetch()` para consultar a API e mostrar os itens na página.
5. Envie um formulário com `fetch()` e método `POST`; mostre mensagens de sucesso e erro.
6. Depois que o fluxo funcionar, estude como salvar e consultar os dados no MySQL usado pelo projeto.

**Projeto de conclusão:** faça uma lista de tarefas. A página deve listar tarefas, cadastrar uma nova e informar erros. Primeiro mantenha os dados em memória; depois persista-os no banco. Reiniciar o servidor apaga dados em memória, mas não dados salvos corretamente no banco.

### Checklist

- [ ] Sei escolher entre `for`, `while` e `do...while`.
- [ ] Sei percorrer e transformar arrays com `map()` e `filter()`.
- [ ] Sei quando usar `Set` e `Map`.
- [ ] Sei tratar erros com `try...catch` e explicar que `except` é de Python.
- [ ] Sei converter dados com `JSON.stringify()` e `JSON.parse()`.
- [ ] Sei usar `Promise`, `async`, `await` e tratar falhas de `fetch()`.
- [ ] Sei testar uma rota e conectar uma chamada do front-end à API.
