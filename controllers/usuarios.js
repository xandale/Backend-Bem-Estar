// controllers/usuarios.js
import { Usuarios } from "../modules/usuario.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
// login
export const login = async (req, res) => {
  const { email,senha } = req.body;

  try {
    const usuario = await Usuarios.findOne({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ mensagem: "Senha incorreta" });
    }

    // ✅ Inclui o perfil no token
    const token = jwt.sign(
      { id: usuario.id},
      process.env.SEGREDO_JWT,
      { expiresIn: "2h" }
    );

    res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: { id: usuario.id, nome: usuario.nome}
    });
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
};
// Criar usuário

export const criarUsuario = async (req, res) => {
  const { nome, email, senha, nascimento, sexo  } = req.body;

  try {
    const existeUsuario = await Usuarios.findOne({ where: { email } });
    if (existeUsuario) {
      return res.status(400).json({ mensagem: "Email já cadastrado" });
    }

    // 🔒 Criptografa a senha antes de salvar
    const senhaCriptografada = await bcrypt.hash(senha, 10); // 10 = número de "salt rounds"

    const novoUsuario = await Usuarios.create({
      nome,
      email,
      senha: senhaCriptografada,
      nascimento,
      sexo
    });

    // 🚫 Não retornar a senha no response
    const { senha: _, ...dadosUsuario } = novoUsuario.toJSON();

    res.status(201).json(dadosUsuario);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
};
