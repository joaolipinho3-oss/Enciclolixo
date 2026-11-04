
import jwt from "jsonwebtoken";

const authCookieName = "enciclolixo_token";

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET não foi configurada.");
    }
    return secret;
}

export function autenticacaoRequisicao(req, res, next) {
    const cookies = req.headers.cookie?.split(";") ?? [];
    const authCookie = cookies.find((cookie) =>
        cookie.trim().startsWith(`${authCookieName}=`)
    );

    if (!authCookie) {
        return res.status(401).json({ e: "Esteja logado para acessar os posts." });
    }

    try {
        const token = decodeURIComponent(
            authCookie.trim().slice(authCookieName.length + 1)
        );
        const payload = jwt.verify(token, getJwtSecret());

        if (typeof payload !== "object" || typeof payload.sub !== "string") {
            return res.status(401).json({
                e: "Sessão expirada ou inválida"
            });
        }

        req.user = payload;
        return next();
    } catch (e) {
        if (
            e.name === "TokenExpiredError" ||
            e.name === "JsonWebTokenError" ||
            e.name === "URIError"
        ) {
            return res.status(401).json({
                e: "Sessão expirada ou inválida"
            });
        }

        console.error("Erro na autenticação: ", e);
        return res.status(500).json({
            e: "Não foi possível validar a sessão."
        });
    }
}
