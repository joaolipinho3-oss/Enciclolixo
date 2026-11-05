import {Router} from 'express';
import pool from '../src/config/db.js';
import {autenticacaoRequisicao} from './autenticarUsuario.js'

const routes = Router();

routes.get("/", autenticacaoRequisicao, async (req, res) => {
    try {
        const[postList] = pool.execute(
            `SELECT
                post.id
                post.author
                post.tittle
                post.content
                post.type
                post.created_at
            `
        )
        return res.json(postList)
        
    } catch (e) {
        console.error("Erro ao listar posts:", error);

        return res.status(500).json({
            e: "Não foi possível carregar os posts."
        });
    }
})

routes.post("/posts", protectRoute, async (req, res) => {
  const { title, content } = req.body;

  const [result] = await pool.execute(
    `INSERT INTO posts (author_id, title, content)
     VALUES (?, ?, ?)`,
    [req.user.id, title, content]
  );

  return res.status(201).json({
    id: result.insertId,
    author_id: req.user.id,
    title,
    content
  });
});