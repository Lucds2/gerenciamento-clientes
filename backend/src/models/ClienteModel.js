const mongoose = require('mongoose');

// 1. Criamos o Schema (o desenho/regras do que é um Cliente)
const ClienteSchema = new mongoose.Schema({
    nome_cliente: {
        type: String,
        required: true // Significa que é obrigatório preencher o nome
    },
     nome_pet: {
        type: String,
        required: true // Significa que é obrigatório preencher o nome
    },
    contato: {
        type: Number,
        required: true
    },
    raca: {
        type: String,
        required: true
    },
    dataCriacao: {
        type: Date,
        default: Date.now // Salva automaticamente o dia e a hora em que o cliente foi criado
    },
    ultima_visita: {
        type: Date
    },
    historico: [
    {
      data: Date,
      servico: String, // ex: "Banho e Tosa", "Vacina"
      valor: Number    // ex: 80.00
    }
  ]
});


const Cliente = mongoose.model('Cliente', ClienteSchema);

module.exports = Cliente;