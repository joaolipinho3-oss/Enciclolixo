import cors from 'cors'
import express from 'express'
import routes from './routes/usuarios';

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

const application = express();
application.use(cors());
application.use(express.json());

application.use("/usuarios", routes);

export default application;

//Rota de teste para verificar se a API está funcionando corretamente.
application.get("/", (req, res) => {
  res.send("API funcionando corretamente!");
});

//Rota de teste para verificar se a API está funcionando corretamente.
application.get("/teste", (req, res) => {
  res.send("API funcionando corretamente!");
});



//Rota de medias, template que retorna todas as medias cadastradas no arquivo medias.json
import medias from '../userDataTest/medias.json' with { type: 'json' };

application.get("/medias", (req, res) => {
  res.json(medias)
})

// Rota de adicionar medias na página index.html, template que adiciona uma media ao arquivo medias.json.
// Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar uma media cadastrada.

application.post("/medias", (req, res) => {
  const { id, title, description, url } = req.body;
  const newMedia = { id, title, description, url };
  medias.push(newMedia);
  res.json(newMedia);
});
