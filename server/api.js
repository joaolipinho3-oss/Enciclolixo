const express = require("express");
const app = express();
app.use(express.json());

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

// Rota de exemplo
app.get("/api", (req, res) => {
  res.json({ message: "Seja bem-vindo à API!" });
});