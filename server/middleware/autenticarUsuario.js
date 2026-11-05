
import { protectRoute } from "./routesProtector.js";

export function autenticacaoRequisicao(req, res, next) {
    return protectRoute(req, res, next);
}
