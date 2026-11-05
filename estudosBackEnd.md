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
