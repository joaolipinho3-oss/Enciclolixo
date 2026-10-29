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