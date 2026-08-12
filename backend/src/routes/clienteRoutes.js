const express = require('express');
const router = express.Router();
const ClienteController = require('../controllers/ClienteController');

router.get('/', ClienteController.listarTodos);
router.post('/', ClienteController.criar);

// 🚀 Novas rotas com o parâmetro :id
router.put('/:id', ClienteController.atualizar);
router.delete('/:id', ClienteController.deletar);
router.put('/:id/limpar-historico', ClienteController.limparHistorico);

module.exports = router;