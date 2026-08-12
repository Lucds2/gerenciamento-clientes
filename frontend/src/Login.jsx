import { useState } from "react";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [senhaAdmin, setSenhaAdmin] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegistering
      ? "http://localhost:3000/registrar"
      : "http://localhost:3000/login";
    const bodyData = isRegistering
      ? { username, password, senhaAdmin }
      : { username, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });
      const data = await response.json();
      if (response.ok) {
        if (isRegistering) {
          setMensagem("✅ Conta criada! Agora entre.");
          setIsRegistering(false);
        } else {
          onLogin();
        }
      } else {
        setMensagem(data.erro);
      }
    } catch (err) {
      console.error("Erro completo:", err); // Isso vai imprimir o erro real no F12 -> Console
      setMensagem("Erro de conexão - Verifique o console do navegador");
    }
  };

  return (
    <>
      <div className="login-container">
        <h2>{isRegistering ? "Criar Conta" : "Login - PetSystem"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Usuário"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <br />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <br />
          {isRegistering && (
            <>
              <input
                type="password"
                placeholder="Senha ADM"
                value={senhaAdmin}
                onChange={(e) => setSenhaAdmin(e.target.value)}
                required
              />
              <br />
            </>
          )}
          <button type="submit">
            {isRegistering ? "Cadastrar" : "Entrar"}
          </button>
        </form>
        <p
          onClick={() => setIsRegistering(!isRegistering)}
          style={{ cursor: "pointer", color: "blue" }}
        >
          {isRegistering ? "Já tem conta? Entrar" : "Solicitar cadastro"}
        </p>
        {mensagem && <p>{mensagem}</p>}
      </div>
    </>
  );
}

export default Login;
