import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import api from "./services/api";
import "./App.css";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import Login from './Login';

function App() {
  // --- HOOKS (todos no topo do componente) ---
  const [termoBusca, setTermoBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState(null);
  const [agendamentos, setAgendamentos] = useState([]);
  const [petSelecionado, setPetSelecionado] = useState("");
  const [dataHoraAgenda, setDataHoraAgenda] = useState("");
  const [servicoAgenda, setServicoAgenda] = useState("");
  const [obsAgenda, setObsAgenda] = useState("");
  const [valorAgenda, setValorAgenda] = useState("");

  // --- ESTADOS DO MÓDULO DE CLIENTES ---
  const [clientes, setClientes] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState("inicio");
  const [nomeCliente, setNomeCliente] = useState("");
  const [nomePet, setNomePet] = useState("");
  const [raca, setRaca] = useState("");
  const [contato, setContato] = useState("");
  const [ultimaVisita, setUltimaVisita] = useState("");
  const [servicoAtual, setServicoAtual] = useState("");
  const [valorAtual, setValorAtual] = useState("");
  const [editando, setEditando] = useState(false);
  const [idPetParaEditar, setIdPetParaEditar] = useState(null);
  const [historicoOriginal, setHistoricoOriginal] = useState([]);

  // Estado para controlar se o usuário está logado
  const [autenticado, setAutenticado] = useState(false);

  // --- FUNÇÕES DA API: CLIENTES ---
  async function buscarClientes() {
    try {
      const resposta = await api.get("/clientes");
      setClientes(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar dados dos clientes:", erro);
    }
  }

  // --- FUNÇÕES DA API: BUSCAR AGENDAMENTOS ---
  async function buscarAgendamentos() {
    try {
      const resposta = await api.get("/agendamentos");
      setAgendamentos(resposta.data);
    } catch (erro) {
      console.error("Erro ao buscar dados da agenda:", erro);
    }
  }

  useEffect(() => {
    // carregar dados iniciais
    buscarClientes();
    buscarAgendamentos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- FUNÇÃO SALVAR OU EDITAR PET ---
  async function manipularFormulario(event) {
    event.preventDefault();

    const dadosPet = {
      nome_cliente: nomeCliente,
      nome_pet: nomePet,
      raca: raca,
      contato: contato,
      ultima_visita: ultimaVisita,
      servico: servicoAtual,
      valor: valorAtual ? parseFloat(valorAtual) : 0,
      historico: historicoOriginal,
    };

    try {
      if (editando) {
        await api.put(`/clientes/${idPetParaEditar}`, dadosPet);
        alert("✅ Dados do pet atualizados com sucesso!");
      } else {
        await api.post("/clientes", dadosPet);
        alert("✅ Novo pet cadastrado com sucesso!");
      }

      cancelarEdicao();
      await buscarClientes();
    } catch (erro) {
      console.error("Erro ao salvar/atualizar pet:", erro);
      alert("Erro ao salvar as informações do pet.");
    }
  }

  // --- SALVAR AGENDAMENTO ---
  async function manipularAgendamento(event) {
    event.preventDefault();
    const dadosAgendamento = {
      clienteId: petSelecionado,
      dataHora: dataHoraAgenda,
      servico: servicoAgenda,
      observacoes: obsAgenda,
      valor: valorAgenda,
    };

    try {
      await api.post("/agendamentos", dadosAgendamento);
      alert("✅ Compromisso agendado com sucesso!");

      setPetSelecionado("");
      setDataHoraAgenda("");
      setServicoAgenda("");
      setObsAgenda("");
      setValorAgenda("");

      await buscarAgendamentos();
      await buscarClientes();

      setAbaAtiva("agenda");
    } catch (erro) {
      console.error(erro);
      if (erro.response && erro.response.data && erro.response.data.erro) {
        alert(`⚠️ Atenção: ${erro.response.data.erro}`);
      } else {
        alert("Erro ao criar agendamento. Tente novamente mais tarde.");
      }
    }
  }

  function iniciarEdicao(cliente) {
    setEditando(true);
    setIdPetParaEditar(cliente._id);
    setNomeCliente(cliente.nome_cliente);
    setNomePet(cliente.nome_pet);
    setRaca(cliente.raca);
    setContato(String(cliente.contato));
    setUltimaVisita(
      cliente.ultima_visita ? cliente.ultima_visita.split("T")[0] : ""
    );
    setHistoricoOriginal(cliente.historico || []);
    setServicoAtual("");
    setValorAtual("");
    setAbaAtiva("cadastro");
  }

  function cancelarEdicao() {
    setEditando(false);
    setIdPetParaEditar(null);
    setNomeCliente("");
    setNomePet("");
    setRaca("");
    setContato("");
    setUltimaVisita("");
    setHistoricoOriginal([]);
    setServicoAtual("");
    setValorAtual("");
    setAbaAtiva("inicio");
  }

  async function deletarPet(id) {
    if (window.confirm("Deseja mesmo remover este pet?")) {
      await api.delete(`/clientes/${id}`);
      buscarClientes();
    }
  }

  async function limparHistoricoPet(id) {
    if (
      window.confirm(
        "⚠️ Tem certeza que deseja APAGAR TODO O HISTÓRICO de atendimentos deste pet? Esta ação não pode ser desfeita."
      )
    ) {
      try {
        await api.put(`/clientes/${id}/limpar-historico`);
        alert("🗑️ Histórico apagado com sucesso!");
        await buscarClientes();
      } catch (erro) {
        console.error("Erro ao limpar histórico:", erro);
        alert("Erro ao tentar limpar o histórico do pet.");
      }
    }
  }

  async function deletarAgendamento(id) {
    if (window.confirm("Deseja mesmo cancelar este agendamento?")) {
      try {
        await api.delete(`/agendamentos/${id}`);
        alert("✅ Agendamento cancelado com sucesso!");
        await buscarAgendamentos();
        await buscarClientes();
      } catch (erro) {
        console.error(erro);
        alert("Erro ao cancelar o agendamento.");
      }
    }
  }

  // --- DERIVED DATA ---
  const clientesFiltrados = clientes.filter((c) =>
    c.nome_pet?.toLowerCase().includes(termoBusca.toLowerCase()) ||
    c.nome_cliente?.toLowerCase().includes(termoBusca.toLowerCase())
  );

  const eventosCalendario = agendamentos.map((agenda) => ({
    id: agenda._id,
    title: `🐾 ${agenda.clienteId?.nome_pet || "Pet"} - ${agenda.servico}`,
    start: agenda.dataHora,
    extendedProps: {
      tutor: agenda.clienteId?.nome_cliente,
      contato: agenda.clienteId?.contato,
      obs: agenda.observacoes,
      status: agenda.status,
    },
  }));

  // --- RENDER (single return) ---
  return (
    <div className="app-container">
      {!autenticado ? (
        <Login onLogin={() => setAutenticado(true)} />
      ) : (
        <>
          <h1>🐶 Petsystem 🐱</h1>
          <p className="bem-vindo">Bem-vindo ao Tunicão!</p>

          {/* MENU DE NAVEGAÇÃO */}
          <nav className="menu-navegacao">
            <button
              className={abaAtiva === "inicio" ? "ativo" : ""}
              onClick={() => setAbaAtiva("inicio")}
            >
              🏠 Início
            </button>
            <button
              className={abaAtiva === "cadastro" ? "ativo" : ""}
              onClick={() => setAbaAtiva("cadastro")}
            >
              {editando ? "✏️ Editar Pet" : "➕ Cadastrar Pet"}
            </button>
            <button
              className={abaAtiva === "lista" ? "ativo" : ""}
              onClick={() => setAbaAtiva("lista")}
            >
              📋 Ver Pets ({clientes.length})
            </button>
            <button
              className={abaAtiva === "nova-agenda" ? "ativo" : ""}
              onClick={() => setAbaAtiva("nova-agenda")}
            >
              📅 Marcar Horário
            </button>
            <button
              className={abaAtiva === "agenda" ? "ativo" : ""}
              onClick={() => setAbaAtiva("agenda")}
            >
              🗓️ Ver Agenda ({agendamentos.length})
            </button>
          </nav>

          {abaAtiva === "inicio" && (
            <div className="tela-boas-vindas">
              <h2>Bem-vindo!</h2>
              <p>Escolha uma opção no menu para gerenciar o Tunicão.</p>
            </div>
          )}

          {/* FORMULÁRIO DE CADASTRO / EDIÇÃO */}
          {abaAtiva === "cadastro" && (
            <form onSubmit={manipularFormulario} className="formulario-cadastro">
              <h2>{editando ? "Editar Pet" : "Novo Cadastro"}</h2>
              <input
                type="text"
                placeholder="Tutor"
                value={nomeCliente}
                onChange={(e) => setNomeCliente(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Nome do Pet"
                value={nomePet}
                onChange={(e) => setNomePet(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Raça"
                value={raca}
                onChange={(e) => setRaca(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Contato"
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                required
              />

              <label>Última Visita:</label>
              <input
                type="date"
                value={ultimaVisita}
                onChange={(e) => setUltimaVisita(e.target.value)}
                required
              />

              <fieldset className="secao-servico">
                <legend>🛠️ Registrar Novo Serviço (Opcional)</legend>
                <input
                  type="text"
                  placeholder="Ex: Banho e Tosa, Hidratação..."
                  value={servicoAtual}
                  onChange={(e) => setServicoAtual(e.target.value)}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Valor (R$)"
                  value={valorAtual}
                  onChange={(e) => setValorAtual(e.target.value)}
                />
              </fieldset>

              <button type="submit" className="botao-salvar">
                {editando ? "Atualizar" : "Salvar"}
              </button>
              <button
                type="button"
                onClick={cancelarEdicao}
                className="botao-cancelar"
              >
                Cancelar
              </button>
            </form>
          )}

          {/* LISTA DE CARDS DOS PETS */}
          {abaAtiva === "lista" && (
            <div className="lista-container">
              <div className="barra-busca">
                <input
                  type="text"
                  placeholder="🔍 Buscar por pet ou tutor..."
                  value={termoBusca}
                  onChange={(e) => setTermoBusca(e.target.value)}
                />
              </div>

              <div className="cards-grid">
                {clientesFiltrados.map((c) => {
                  const dataVisita = c.ultima_visita ? new Date(c.ultima_visita) : new Date();
                  const diffDays = Math.ceil(Math.abs(new Date() - dataVisita) / (1000 * 60 * 60 * 24));
                  const precisaAgendar = diffDays > 30;

                  return (
                    <motion.div
                      key={c._id}
                      className={`card-cliente ${precisaAgendar ? "alerta-atencao" : ""}`}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <h3>🐾 {c.nome_pet}</h3>
                      <p><strong>Raça:</strong> {c.raca}</p>
                      <p><strong>Tutor:</strong> {c.nome_cliente}</p>
                      <p><strong>Contato:</strong> {c.contato}</p>
                      <p>
                        <strong>Última visita:</strong>{" "}
                        {c.ultima_visita ? `${diffDays} dias atrás` : "Sem data"}
                      </p>

                      {precisaAgendar && (
                        <span className="badge-alerta">⚠️ Precisando de banho!</span>
                      )}

                      <div className="historico-atendimentos">
                        <h4>📋 Últimos Atendimentos:</h4>
                        {c.historico && c.historico.length > 0 ? (
                          <ul>
                            {[...c.historico]
                              .sort((a, b) => new Date(b.data) - new Date(a.data))
                              .slice(0, 4)
                              .map((h, idx) => (
                                <li key={h._id || idx} className="item-historico-lista">
                                  <span>
                                    {h.data
                                      ? new Date(h.data).toLocaleDateString("pt-BR", { timeZone: "UTC" })
                                      : "Sem data"
                                    }
                                  </span>{" "}
                                  {h.servico || "Serviço não especificado"} -{" "}
                                  <strong>
                                    R$ {h.valor ? Number(h.valor).toFixed(2) : "0.00"}
                                  </strong>
                                </li>
                              ))}
                          </ul>
                        ) : (
                          <p className="sem-historico">Nenhum serviço registrado ainda.</p>
                        )}
                      </div>

                      <div className="botoes-card">
                        <button onClick={() => iniciarEdicao(c)} className="botao-editar">
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => limparHistoricoPet(c._id)}
                          className="botao-limpar"
                          title="Apagar todo o histórico de atendimentos"
                        >
                          🗑️ Limpar
                        </button>
                        <button onClick={() => deletarPet(c._id)} className="botao-deletar">
                          ❌ Excluir
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FORMULÁRIO DE AGENDAMENTO */}
          {abaAtiva === "nova-agenda" && (
            <form onSubmit={manipularAgendamento} className="formulario-cadastro">
              <h2>📅 Marcar Horário na Agenda</h2>

              <label>Selecione o Pet/Cliente:</label>
              <select
                value={petSelecionado}
                onChange={(e) => setPetSelecionado(e.target.value)}
                required
              >
                <option value="">-- Escolha um Pet Cadastrado --</option>
                {clientes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.nome_pet} (Tutor: {c.nome_cliente})
                  </option>
                ))}
              </select>

              <label>Data e Hora do Atendimento:</label>
              <input
                type="datetime-local"
                value={dataHoraAgenda}
                onChange={(e) => setDataHoraAgenda(e.target.value)}
                required
              />

              <label>Serviço Pretendido:</label>
              <input
                type="text"
                placeholder="Ex: Banho, Tosa Higiênica, Combo..."
                value={servicoAgenda}
                onChange={(e) => setServicoAgenda(e.target.value)}
                required
              />

              <label>Valor do Serviço (R$):</label>
              <input
                type="number"
                step="0.01"
                placeholder="Valor (R$)"
                value={valorAgenda}
                onChange={(e) => setValorAgenda(e.target.value)}
                required
              />

              <label>Observações (Opcional):</label>
              <textarea
                placeholder="Ex: Pet bravo, alergia a shampoo de coco..."
                value={obsAgenda}
                onChange={(e) => setObsAgenda(e.target.value)}
                rows="3"
              />

              <button type="submit" className="botao-salvar">
                Confirmar Agendamento
              </button>
            </form>
          )}

          {/* ABA DA AGENDA COM O FULLCALENDAR INTERATIVO */}
          {abaAtiva === "agenda" && (
            <div
              className="lista-container"
              style={{
                backgroundColor: "#fff",
                padding: "20px",
                borderRadius: "12px",
                color: "#333",
              }}
            >
              <h2>🗓️ Agenda Interativa - Tunicão</h2>

              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin]}
                initialView="timeGridWeek"
                locale="pt-br"
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "dayGridMonth,timeGridWeek,timeGridDay",
                }}
                buttonText={{
                  today: "Hoje",
                  month: "Mês",
                  week: "Semana",
                  day: "Dia",
                }}
                slotMinTime="07:00:00"
                slotMaxTime="19:00:00"
                allDaySlot={false}
                events={eventosCalendario}
                eventClick={(info) => {
                  setAgendamentoSelecionado({
                    id: info.event.id,
                    title: info.event.title,
                    tutor: info.event.extendedProps.tutor,
                    contato: info.event.extendedProps.contato,
                    obs: info.event.extendedProps.obs,
                    status: info.event.extendedProps.status,
                  });
                  setModalAberto(true);
                }}
              />
            </div>
          )}

          {/* MODAL CUSTOMIZADO DE DETALHES DO AGENDAMENTO */}
          {modalAberto && agendamentoSelecionado && (
            <div className="modal-overlay">
              <div className="modal-conteudo">
                <h3>📋 Detalhes do Agendamento</h3>

                <div className="modal-dados">
                  <p><strong>🐾 Detalhes:</strong> {agendamentoSelecionado.title}</p>
                  <p><strong>👤 Tutor:</strong> {agendamentoSelecionado.tutor || "Não informado"}</p>
                  <p><strong>📞 Contato:</strong> {agendamentoSelecionado.contato || "Sem contato"}</p>
                  <p><strong>💡 Obs:</strong> {agendamentoSelecionado.obs || "Nenhuma"}</p>
                  <p><strong>⚡ Status:</strong> {agendamentoSelecionado.status || "Agendado"}</p>
                </div>

                <div className="modal-botoes">
                  <button
                    className="btn-modal-excluir"
                    onClick={async () => {
                      if (window.confirm("Tem certeza absoluta que deseja apagar esse horário?")) {
                        await deletarAgendamento(agendamentoSelecionado.id);
                        setModalAberto(false);
                      }
                    }}
                  >
                    ❌ Excluir Agendamento
                  </button>

                  <button className="btn-modal-voltar" onClick={() => setModalAberto(false)}>
                    Voltar para a Agenda
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
