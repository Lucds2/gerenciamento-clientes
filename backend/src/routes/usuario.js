const express = require('express');
const app = express.Router(); 
const Usuario = require("../models/Usuario"); // Caminho correto saindo de routes para models

app.post("/registrar", async (req, res) => {
  const { username, password, senhaAdmin } = req.body;
  const SENHA_ADM_CORRETA = "admin123"; 

  try {
    // 1. Verifica a Chave Mestra
    if (senhaAdmin !== SENHA_ADM_CORRETA) {
      // Retornamos um erro específico aqui
      return res.status(401).json({ erro: "⚠️ Senha do Administrador inválida!" });
    }

    // 2. Verifica se o usuário já existe
    const usuarioExiste = await Usuario.findOne({ username });
    if (usuarioExiste) {
      return res.status(400).json({ erro: "⚠️ Usuário já cadastrado." });
    }

    // 3. Cria o novo usuário
    const novoUsuario = new Usuario({ username, password });
    await novoUsuario.save();
    
    res.status(201).json({ mensagem: "✅ Conta criada com sucesso!" });
  } catch (erro) {
    res.status(500).json({ erro: "Erro interno no servidor." });
  }
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const usuario = await Usuario.findOne({ username });
    // Verifica se usuário existe e se a senha confere
    if (!usuario || usuario.password !== password) {
      return res.status(400).json({ erro: "⚠️ Usuário ou senha incorretos." });
    }
    res.status(200).json({ mensagem: "✅ Login realizado com sucesso!" });
  } catch (erro) {
    res.status(500).json({ erro: "Erro interno no servidor." });
  }
});

module.exports = app;