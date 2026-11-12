import bcrypt from "bcrypt";
import pool from "../config/db.js";

export async function ensureRootModerator() {
  const username = process.env.USER_ROOT?.trim();
  const email = process.env.USER_ROOT_EMAIL?.trim().toLowerCase();
  const password = process.env.USER_ROOT_PASSWORD;
  const configuredValues = [username, email, password].filter(Boolean).length;

  if (configuredValues === 0) {
    return;
  }
  if (configuredValues !== 3) {
    throw new Error(
      "Configure USER_ROOT, USER_ROOT_EMAIL e USER_ROOT_PASSWORD para criar o moderador root.",
    );
  }
  if (
    username.length > 40 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 255 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error("Os dados configurados para o moderador root são inválidos.");
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [matches] = await connection.execute(
      `SELECT id, username, email, senha_hash, role
       FROM users
       WHERE email = ? OR username = ?
       FOR UPDATE`,
      [email, username],
    );

    if (
      matches.length > 1 ||
      (matches.length === 1 &&
        String(matches[0].email).toLowerCase() !== email)
    ) {
      throw new Error(
        "O email ou nome configurado para o moderador root já pertence a outra conta.",
      );
    }

    const passwordHash =
      matches.length === 1 &&
      (await bcrypt.compare(password, matches[0].senha_hash))
        ? matches[0].senha_hash
        : await bcrypt.hash(password, 12);

    if (matches.length === 1) {
      await connection.execute(
        `UPDATE users
         SET username = ?, email = ?, senha_hash = ?, role = 'moderator'
         WHERE id = ?`,
        [username, email, passwordHash, matches[0].id],
      );
    } else {
      await connection.execute(
        `INSERT INTO users (username, email, bio, senha_hash, role)
         VALUES (?, ?, '', ?, 'moderator')`,
        [username, email, passwordHash],
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
