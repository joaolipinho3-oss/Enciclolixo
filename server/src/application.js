import cors from 'cors';
import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/usuarios.js';
import mediaRoutes from './routes/medias.js';
import cronRoutes from './routes/cron.js';
import postRoutes from '../middleware/posts.js';
import catalogRoutes from '../middleware/catalog.js';
import cookieParser from 'cookie-parser';

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

const application = express();
const publicDirectory = fileURLToPath(new URL('../../public', import.meta.url));
const htmlDirectory = fileURLToPath(new URL('../../public/html', import.meta.url));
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
application.use("/api/cron", cronRoutes);
application.use("/posts", postRoutes);
application.use("/catalog", catalogRoutes);
application.use("/public", express.static(publicDirectory));
application.use("/Photos", express.static(path.join(publicDirectory, "Photos")));
application.use(express.static(htmlDirectory));

application.get("/", (_request, response) => {
    response.sendFile(path.join(htmlDirectory, "index.html"));
});

export default application;