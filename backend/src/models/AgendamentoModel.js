const mongoose = require('mongoose');

const AgendamentoSchema = new mongoose.Schema({
  // Aqui, nós "conectamos" o agendamento ao cliente que você já tem cadastrado.
  // O MongoDB vai guardar o ID do cliente aqui dentro.
  clienteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente', // Deve ser o mesmo nome que você usou no mongoose.model do seu ClienteModel
    required: true
  },
  dataHora: {
    type: Date,
    required: true
  },
  servico: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Agendado', 'Em Banho', 'Pronto', 'Entregue'],
    default: 'Agendado' // Todo agendamento começa como 'Agendado'
  },
  observacoes: {
    type: String
  }
}, { timestamps: true }); // O timestamps cria automaticamente os campos "criado em" e "atualizado em"

module.exports = mongoose.model('Agendamento', AgendamentoSchema);