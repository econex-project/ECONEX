const formulario = document.getElementById("formulario-login");

formulario.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value;

  if (!email || !senha) {
    alert("Preencha todos os campos.");
    return;
  }

  // Ativa a sessão simulada
  EconexAuth.fazerLogin(email);

  // Retorna para a Home
  window.location.href = "../home/index.html";
});

// Mostrar ou ocultar senha
const senha = document.getElementById("senha");
const botaoSenha = document.getElementById("mostrar-senha");

botaoSenha.addEventListener("click", function () {
  senha.type = senha.type === "password" ? "text" : "password";
});
