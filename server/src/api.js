/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

import express, { application } from "express";

const aplication = express();

aplication.use(express.json());
aplication.use(cors());

aplication.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});  