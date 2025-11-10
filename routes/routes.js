// routes/routes.js
import express from "express";
import { criarUsuario, login } from "../controllers/usuarios.js";
import { handleRelatorio } from "../controllers/formController.js"
import { autenticar  } from "../middlewares/autenticacao.js";
const router = express.Router();
// Rotas para usuários
router.post("/usuarios", criarUsuario); // criação de usuário
router.post("/login",login); // login
// Rotas para chamados
router.post("/relatorio", handleRelatorio);
export default router;