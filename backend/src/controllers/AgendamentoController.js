const Agendamento = require("../models/AgendamentoModel");
const Cliente = require("../models/ClienteModel");

const AgendamentoController = {
  // POST: Criar um compromisso na agenda e lançar no histórico com o valor correto
  async criar(req, res) {
    try {
      // 🚀 RECEBEMOS O VALOR AGORA TAMBÉM DO FRONT-END
      const { clienteId, dataHora, servico, observacoes, valor } = req.body;

      // 1. Validação de conflito de horário
      const horarioOcupado = await Agendamento.findOne({ dataHora: dataHora });
      if (horarioOcupado) {
        return res.status(400).json({
          erro: "Este horário já está preenchido por outro pet. Por favor, escolha outro momento!",
        });
      }

      // 2. Cria o agendamento
      const novoAgendamento = await Agendamento.create({
        clienteId,
        dataHora,
        servico,
        observacoes,
      });

      // 3. Atualiza o histórico do Pet adicionando o novo serviço
      const clienteAtualizado = await Cliente.findByIdAndUpdate(
        clienteId,
        {
          $push: {
            historico: {
              data: dataHora,
              servico: servico,
              valor: valor ? parseFloat(valor) : 0, // Trata o valor para salvar como número decimal
            },
          },
        },
        { returnDocument: "after" }, // Retorna o documento já com o novo item no array para podermos calcular
      );

      // 🚀 RECALCULA A MAIOR DATA PARA O CARD DO PET (Garante que datas futuras fiquem em destaque se houver)
      if (clienteAtualizado && clienteAtualizado.historico.length > 0) {
        // Clonamos o histórico e ordenamos colocando a maior data de todas na posição [0]
        const historicoOrdenado = [...clienteAtualizado.historico].sort(
          (a, b) => new Date(b.data) - new Date(a.data),
        );
        const maiorDataReal = historicoOrdenado[0].data;

        // Atualiza o campo principal do card com a maior data real encontrada
        await Cliente.findByIdAndUpdate(clienteId, {
          $set: { ultima_visita: maiorDataReal },
        });
      }

      res.status(201).json(novoAgendamento);
    } catch (erro) {
      console.error("❌ Erro ao criar agendamento:", erro.message);
      res.status(500).json({ erro: "Erro ao salvar o agendamento." });
    }
  },

  // GET: Listar a agenda (continua igual)
  async listarTodos(req, res) {
    try {
      const agenda = await Agendamento.find()
        .populate("clienteId")
        .sort({ dataHora: 1 });
      res.json(agenda);
    } catch (erro) {
      console.error("❌ Erro ao listar agenda:", erro.message);
      res.status(500).json({ erro: "Erro ao buscar os agendamentos." });
    }
  },

  // DELETE: Remover agendamento por ID e limpar o histórico do pet correspondente
  async deletar(req, res) {
    try {
      const { id } = req.params;

      // 1. Procuramos o agendamento ANTES de deletar para colher os dados dele
      const agendamentoParaDeletar = await Agendamento.findById(id);

      if (!agendamentoParaDeletar) {
        return res.status(404).json({ erro: "Agendamento não encontrado." });
      }

      // 2. Extraímos os dados necessários para limpar o histórico do pet
      const { clienteId, dataHora, servico } = agendamentoParaDeletar;

      // 3. Deletamos o agendamento da tabela/coleção de agendamentos
      await Agendamento.findByIdAndDelete(id);

      // 4. REMOVE DO HISTÓRICO: Usamos o operador $pull do MongoDB
      // Ele remove do array 'historico' o item que bater exatamente com a data e o serviço
      const clienteAposExclusao = await Cliente.findByIdAndUpdate(
        clienteId,
        {
          $pull: {
            historico: {
              data: dataHora,
              servico: servico,
            },
          },
        },
        { returnDocument: "after" }, // Retorna o cliente atualizado sem o item deletado
      );

      // 5. 🚀 RECALCULA A MAIOR DATA RESTANTE APÓS A EXCLUSÃO (CORRIGIDO PARA DATAS MULTIPLAS)
      if (clienteAposExclusao && clienteAposExclusao.historico.length > 0) {
        // Ordena o histórico restante de forma decrescente para achar a maior data que sobrou
        const historicoOrdenado = [...clienteAposExclusao.historico].sort(
          (a, b) => new Date(b.data) - new Date(a.data),
        );
        const maiorDataRestante = historicoOrdenado[0].data;

        await Cliente.findByIdAndUpdate(clienteId, {
          $set: { ultima_visita: maiorDataRestante },
        });
      } else {
        // Se não sobrou nenhum serviço no histórico, limpamos o campo
        await Cliente.findByIdAndUpdate(clienteId, {
          $set: { ultima_visita: null },
        });
      }

      res.json({
        mensagem: "Agendamento cancelado e histórico limpo com sucesso!",
      });
    } catch (erro) {
      console.error(
        "❌ Erro ao deletar agendamento e limpar histórico:",
        erro.message,
      );
      res.status(500).json({ erro: "Erro ao cancelar o agendamento." });
    }
  },
};

module.exports = AgendamentoController;
