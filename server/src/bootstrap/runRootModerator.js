import { ensureRootModerator } from "./rootModerator.js";

if (
  !process.env.USER_ROOT?.trim() ||
  !process.env.USER_ROOT_EMAIL?.trim() ||
  !process.env.USER_ROOT_PASSWORD
) {
  throw new Error(
    "Configure USER_ROOT, USER_ROOT_EMAIL e USER_ROOT_PASSWORD para criar o moderador root.",
  );
}

try {
  await ensureRootModerator();
  console.log("Moderador root configurado.");
} catch (error) {
  console.error("Não foi possível configurar o moderador root:", error);
  process.exitCode = 1;
}
