import pool from "./db.js";
import cors from "cors";
import express from "express";
import mysql from "mysql2/promise";

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

import users from '../userDataTest/users.json' with { type: 'json' };

const aplication = express();
aplication.use(cors());
aplication.use(express.json());

aplication.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

aplication.get("/usuarios", (req, res) => {
  res.json(users);
});