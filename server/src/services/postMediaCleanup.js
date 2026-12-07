import pool from "../config/db.js";
import { deleteFromCloudinary } from "./cloudinary.js";

const cleanupBatchSize = 10;
const cleanupIntervalMs = 30_000;

let cleanupTimer;
let cleanupRunning = false;

export async function processPendingPostMediaCleanup(postId) {
  let connection;
  let transactionOpen = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionOpen = true;

    const [jobs] =
      postId === undefined
        ? await connection.execute(
            `SELECT id, public_id, resource_type
             FROM post_media_deletion_jobs
               ORDER BY last_attempt_at IS NOT NULL ASC, last_attempt_at ASC, id ASC
             LIMIT ${cleanupBatchSize}
             FOR UPDATE`,
          )
        : await connection.execute(
            `SELECT id, public_id, resource_type
             FROM post_media_deletion_jobs
             WHERE post_id = ?
             ORDER BY last_attempt_at IS NOT NULL ASC, last_attempt_at ASC, id ASC
             LIMIT ${cleanupBatchSize}
             FOR UPDATE`,
            [postId],
          );

    for (const job of jobs) {
      try {
        const deletion = await deleteFromCloudinary(
          job.public_id,
          job.resource_type,
        );
        if (!deletion || !["ok", "not found"].includes(deletion.result)) {
          throw new Error(
            `Cloudinary não confirmou a remoção: ${deletion?.result ?? "resposta vazia"}`,
          );
        }
      } catch (error) {
        console.error(
          "A limpeza de uma mídia de post permanece pendente:",
          error,
        );
        await connection.execute(
          `UPDATE post_media_deletion_jobs
           SET attempt_count = attempt_count + 1,
               last_attempt_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [job.id],
        );
        continue;
      }

      await connection.execute(
        "DELETE FROM post_media_deletion_jobs WHERE id = ?",
        [job.id],
      );
    }

    await connection.commit();
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Erro ao reverter a limpeza de mídias de posts:",
          rollbackError,
        );
      }
    }
    throw error;
  } finally {
    connection?.release();
  }
}

export function startPostMediaCleanupWorker() {
  if (cleanupTimer) {
    return;
  }

  const runCleanup = async () => {
    if (cleanupRunning) {
      return;
    }

    cleanupRunning = true;
    try {
      await processPendingPostMediaCleanup();
    } catch (error) {
      console.error(
        "Não foi possível processar a fila de mídias de posts:",
        error,
      );
    } finally {
      cleanupRunning = false;
    }
  };

  void runCleanup();
  cleanupTimer = setInterval(runCleanup, cleanupIntervalMs);
  cleanupTimer.unref();
}
