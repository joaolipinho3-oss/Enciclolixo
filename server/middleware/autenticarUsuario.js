import jwt from 'jsonwebtoken';

export function autenticacaoRequisicao(req, res, next) {
    const cookies = req.headers.cookie?.split(";");
    const authCookie =  cookies.find((cookie) => {
        cookie.trim().startsWith("enciclolixo_token=")
});

    if (!authCookie) {
    return res.status(400).json({ e: "Esteja logado para acessar os posts."})
    }

    try {
        //Implementar payload
    } catch (e) {
        if (e.name === "TokenExpiredError" || e.name === "") {
            return res.status(401).json({
                e: "Sessão expirada ou inválida"
            });
        }
        console.error("Erro na autenticação: ", e);
        return res.status(500).json({
            e: "Não foi possível validar a sessão."
        })
    }
}