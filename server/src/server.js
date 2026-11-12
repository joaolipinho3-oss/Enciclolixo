import application from './application.js'
import { ensureRootModerator } from "./bootstrap/rootModerator.js";

try {
  await ensureRootModerator();
  application.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
  });
} catch (error) {
  console.error("Não foi possível inicializar o moderador root:", error);
  process.exitCode = 1;
}