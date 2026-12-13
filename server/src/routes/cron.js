import { timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { processPendingPostMediaCleanup } from "../services/postMediaCleanup.js";

const routes = Router();

routes.get("/post-media-cleanup", async (request, response) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return response
      .status(503)
      .json({ e: "A tarefa agendada não está configurada." });
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const provided = Buffer.from(request.get("authorization") ?? "");
  if (
    expected.length !== provided.length ||
    !timingSafeEqual(expected, provided)
  ) {
    return response.status(401).json({ e: "Não autorizado." });
  }

  try {
    await processPendingPostMediaCleanup();
    return response.status(204).end();
  } catch (error) {
    console.error("Não foi possível processar a fila de mídias de posts:", error);
    return response
      .status(500)
      .json({ e: "Não foi possível processar a fila de mídias." });
  }
});

export default routes;
