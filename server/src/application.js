import cors from 'cors';
import express from 'express';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/usuarios.js';
import mediaRoutes from './routes/medias.js';
import postRoutes from '../middleware/posts.js';
import cookieParser from 'cookie-parser';

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

const application = express();
application.use(cors({
    origin: process.env.NODE_API_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
application.use(express.json());

//Cookie parser middleware para ler cookies nas requisições
application.use(cookieParser());

//Rotas usadas pela aplicação
application.use("/usuarios", userRoutes);
application.use("/auth", authRoutes);
application.use("/medias", mediaRoutes);
application.use("/posts", postRoutes);
application.use(express.static(fileURLToPath(new URL('../../public', import.meta.url))));

export default application;