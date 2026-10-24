import pool from "./db.js";
import cors from "cors";
import express from "express";
import mysql from "mysql2/promise";

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

const aplication = express();
aplication.use(cors());
aplication.use(express.json());

aplication.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});


//Rota de teste para verificar se a API está funcionando corretamente.
aplication.get("/", (req, res) => {
  res.send("API funcionando corretamente!");
});

//Rota de teste para verificar se a API está funcionando corretamente.
aplication.get("/teste", (req, res) => {
  res.send("API funcionando corretamente!");
});

//Rota de usuários, template que retorna todos os usuários cadastrados no arquivo users.json.
//Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para retornar todos os usuários cadastrados.
import users from '../userDataTest/users.json' with { type: 'json' };

aplication.get("/usuarios", (req, res) => {
  res.json(users);
});

//Rota de adicionar usuário, template que adiciona um usuário ao arquivo users.json.
//Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar um usuário cadastrado.

aplication.post("/usuarios", (req, res) => {
  const { id, role, name, email, password, bio } = req.body;
  const newUser = { id, role, name, email, password, bio };
  users.push(newUser);
  res.json(newUser);
});

//Rota de medias, template que retorna todas as medias cadastradas no arquivo medias.json
import medias from '../userDataTest/medias.json' with { type: 'json' };

aplication.get("/medias", (req, res) => {
  res.json(medias)
})

// Rota de adicionar medias na página index.html, template que adiciona uma media ao arquivo medias.json.
// Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar uma media cadastrada.

aplication.post("/medias", (req, res) => {
  const { id, title, description, url } = req.body;
  const newMedia = { id, title, description, url };
  medias.push(newMedia);
  res.json(newMedia);
});

