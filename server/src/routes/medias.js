import { Router } from "express";

const routes = Router();

// Rota de requisição medias na página index.html.
routes.get("/", async(req, res) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ e: "Envie os dados do usuário em JSON." });
  }
  try {
    const [posts] = await pool.execute(
      "SELECT (id, media_type, url) FROM media"
    );
    return res.json(posts);
  } catch (e) {
    console.error("Não foi possível carregar a página: ", e)
    return res.status(500).json({
      e: "Não há nada para exibir"
    });
  }
})


// Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar uma media cadastrada.
routes.post("/", (req, res) => {
  const { id, title, description, url } = req.body;
});

export default routes;