const express = require("express");
const app = express();
app.use(express.json());

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

/* ROTA DE EXEMPLO DE API
app.get("/api", (req, res) => {
  res.json({ message: "Seja bem-vindo à API!" });
}); */

//app.get("/", (req, res) => {});

app.get("/api", (req, res) => {
  res.json({ message: "Seja bem-vindo à API!" });
});

app.get("/", (req, res) => {
  res.send({
    message: "Seja bem-vindo à API!",
  });
});

app.get("/uploads", (req, res) => {
  const posts = [
    { id: 1, title: "Post 1", content: "Conteúdo do Post 1" },
    { id: 2, title: "Post 2", content: "Conteúdo do Post 2" },
    { id: 3, title: "Post 3", content: "Conteúdo do Post 3" },
  ];
  res.json(posts);
});

