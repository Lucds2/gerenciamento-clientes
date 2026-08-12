const Cliente = require("../models/ClienteModel");

const ClienteController = {
  async listarTodos(req, res) {
    try {
      const clientes = await Cliente.find().sort({ nome_pet: 1 });

      // 🚀 INVERTE A ORDEM DO HISTÓRICO DE CADA CLIENTE
      const clientesOrdenados = clientes.map((cliente) => {
        // Convertemos o documento do Mongoose para um objeto JavaScript comum
        const objCliente = cliente.toObject();

        if (objCliente.historico && objCliente.historico.length > 0) {
          // Ordena o histórico: datas mais recentes (futuras) primeiro
          objCliente.historico.sort(
            (a, b) => new Date(b.data) - new Date(a.data),
          );
        }

        return objCliente;
      });

      res.json(clientesOrdenados);
    } catch (erro) {
      console.error("❌ Erro ao listar clientes:", erro.message);
      res.status(500).json({ erro: "Erro ao buscar a lista de clientes." });
    }
  },

  async criar(req, res) {
    try {
      // 1. Adicione 'ultima_visita' e 'historico' aqui
      const {
        nome_cliente,
        nome_pet,
        contato,
        raca,
        ultima_visita,
        historico,
      } = req.body;

      // 2. E aqui, para incluir no objeto de criação
      const novoRegistro = await Cliente.create({
        nome_cliente,
        nome_pet,
        contato,
        raca,
        ultima_visita,
        historico,
      });

      res.status(201).json(novoRegistro);
    } catch (erro) {
      console.error("❌ Erro ao criar registro:", erro.message);
      res
        .status(500)
        .json({ erro: "Erro ao salvar o registro no banco de dados." });
    }
  },

  // Dentro do seu ClienteController.js

  async atualizar(req, res) {
    try {
      const { id } = req.params;
      // 🚀 Pegamos os campos normais e também os campos opcionais de serviço do Front-end
      const {
        nome_tutor,
        nome_pet,
        raca,
        telefone,
        ultima_visita,
        servico,
        valor,
      } = req.body;

      // 1. Criamos o objeto com os dados básicos que sempre serão atualizados
      const dadosAtualizacao = {
        nome_tutor,
        nome_pet,
        raca,
        telefone,
        ultima_visita,
      };

      // 2. Montamos a query base do Mongoose
      let query = { $set: dadosAtualizacao };

      // 🚀 3. SE O USUÁRIO DIGITOU UM SERVIÇO NA EDIÇÃO, LANÇAMOS NO HISTÓRICO!
      if (servico && servico.trim() !== "") {
        query.$push = {
          historico: {
            data: ultima_visita || new Date(), // Se não veio data, usa o momento atual
            servico: servico,
            valor: valor ? parseFloat(valor) : 0,
          },
        };
      }

      // 4. Executa a atualização principal no banco de dados
      const clienteAtualizado = await Cliente.findByIdAndUpdate(id, query, {
        returnDocument: "after", // Retorna o documento atualizado para podermos enviar na resposta
      });

      if (!clienteAtualizado) {
        return res.status(404).json({ erro: "Cliente não encontrado." });
      }

      // 🚀 5. RECALCULA A MAIOR DATA DE TODAS (Garante que a ordenação e destaque funcionem)
      if (
        clienteAtualizado.historico &&
        clienteAtualizado.historico.length > 0
      ) {
        const historicoOrdenado = [...clienteAtualizado.historico].sort(
          (a, b) => new Date(b.data) - new Date(a.data),
        );
        const maiorDataReal = historicoOrdenado[0].data;

        // Sincroniza o campo principal do card com a maior data real encontrada
        await Cliente.findByIdAndUpdate(id, {
          $set: { ultima_visita: maiorDataReal },
        });
      }

      res.json({
        mensagem: "Cadastro e histórico atualizados com sucesso!",
        cliente: clienteAtualizado,
      });
    } catch (erro) {
      console.error("❌ Erro ao atualizar cliente:", erro.message);
      res.status(500).json({ erro: "Erro ao atualizar os dados do pet." });
    }
  },
  async deletar(req, res) {
    try {
      const { id } = req.params;
      const registroDeletado = await Cliente.findByIdAndDelete(id);

      if (!registroDeletado) {
        return res.status(404).json({ erro: "Registro não encontrado." });
      }

      res.json({ mensagem: "✅ Registro do Petshop removido com sucesso!" });
    } catch (erro) {
      console.error("❌ Erro ao deletar:", erro.message);
      res.status(500).json({ erro: "Erro ao remover o registro." });
    }
  },

  // Dentro de ClienteController.js:

  async limparHistorico(req, res) {
    try {
      const { id } = req.params;

      // Atualiza o cliente limpando o array de historico e resetando a ultima_visita
      const clienteAtualizado = await Cliente.findByIdAndUpdate(
        id,
        {
          $set: {
            historico: [],
            ultima_visita: null,
          },
        },
        { returnDocument: "after" }, // Retorna o documento atualizado para podermos enviar na resposta,
      );

      if (!clienteAtualizado) {
        return res.status(404).json({ erro: "Cliente não encontrado." });
      }

      res.json({
        mensagem: "Histórico do pet limpo com sucesso!",
        cliente: clienteAtualizado,
      });
    } catch (erro) {
      console.error("❌ Erro ao limpar histórico do cliente:", erro.message);
      res.status(500).json({ erro: "Erro ao limpar o histórico." });
    }
  },
};

module.exports = ClienteController;
