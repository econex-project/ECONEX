const formulario = document.getElementById("formulario-cadastro");

formulario.addEventListener("submit", function (event) {
  event.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const nascimento = document.getElementById("nascimento").value;
  const senha = document.getElementById("senha").value;
  const confirmarSenha = document.getElementById("confirmar-senha").value;

  // Verifica se todos os campos foram preenchidos
  if (!nome || !email || !nascimento || !senha || !confirmarSenha) {
    alert("Preencha todos os campos.");
    return;
  }

  // Verifica o tamanho da senha
  if (senha.length < 8) {
    alert("A senha deve ter pelo menos 8 caracteres.");
    return;
  }

  // Verifica se as senhas são iguais
  if (senha !== confirmarSenha) {
    alert("As senhas não coincidem.");
    return;
  }

  // Cria a sessão simulada
  EconexAuth.cadastrarUsuario(nome, email);

  alert("Cadastro realizado com sucesso!");

  // Redireciona para a Home
  window.location.href = "../home/index.html";
});

// Mostrar ou ocultar senha
const campoSenha = document.getElementById("senha");
const campoConfirmarSenha = document.getElementById("confirmar-senha");

const botaoSenha = document.getElementById("mostrar-senha");
const botaoConfirmarSenha = document.getElementById("mostrar-confirmar-senha");

botaoSenha.addEventListener("click", function () {
  campoSenha.type = campoSenha.type === "password" ? "text" : "password";
});

botaoConfirmarSenha.addEventListener("click", function () {
  campoConfirmarSenha.type =
    campoConfirmarSenha.type === "password" ? "text" : "password";
});
