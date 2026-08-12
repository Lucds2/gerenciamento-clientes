const express = require('express');
const router = express.Router();
// Importamos o controlador que você criou no passo anterior
const AgendamentoController = require('../controllers/AgendamentoController');

// Rota para salvar um novo agendamento (POST)
router.post('/', AgendamentoController.criar);

// Rota para listar todos os agendamentos (GET)
router.get('/', AgendamentoController.listarTodos);

router.delete('/:id', AgendamentoController.deletar);

module.exports = router;