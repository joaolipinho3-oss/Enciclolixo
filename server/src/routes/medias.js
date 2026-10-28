import { Router } from "express";

const routes = Router();

//Rota de teste para verificar se a API está funcionando corretamente.
routes.get("/", (req, res) => {
  res.send("API funcionando corretamente!");
});

//Rota de teste para verificar se a API está funcionando corretamente.
routes.get("/teste", (req, res) => {
  res.send("API funcionando corretamente!");
});



//Rota de medias, template que retorna todas as medias cadastradas no arquivo medias.json
import medias from '../../userDataTest/medias.json' with { type: 'json' };

routes.get("/", (req, res) => {
  res.json(medias)
})

// Rota de adicionar medias na página index.html, template que adiciona uma media ao arquivo medias.json.
// Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar uma media cadastrada.

routes.post("/", (req, res) => {
  const { id, title, description, url } = req.body;
  const newMedia = { id, title, description, url };
  medias.push(newMedia);
  res.json(newMedia);
});

export default routes;