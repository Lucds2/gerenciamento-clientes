const express = require('express');
const cors = require('cors'); 
const app = express(); 

// 1. PRIMEIRO: Middlewares (Essenciais para o servidor entender o que recebe)
app.use(cors()); 
app.use(express.json()); 

// 2. SEGUNDO: Importação das rotas
const path = require('path');
const usuarioRoutes = require(path.join(__dirname, 'src', 'routes', 'usuario'));
const clienteRoutes = require('./src/routes/clienteRoutes');
const agendamentoRoutes = require('./src/routes/agendamentoRoutes');
const conectarBanco = require('./src/db');

const PORTA = 3000;

// 3. TERCEIRO: Registro das rotas
app.get('/', (req, res) => {
    res.send("Olá, mundo! Meu servidor do Petshop está vivo.");
});

app.use(usuarioRoutes);
app.use('/clientes', clienteRoutes);
app.use('/agendamentos', agendamentoRoutes);

// 4. QUARTO: Conexão e Inicialização
conectarBanco();

app.listen(PORTA, () => {
    console.log(`Servidor rodando com sucesso na porta ${PORTA}`);
});