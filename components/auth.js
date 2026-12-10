const CHAVE_USUARIO = "econex_usuario";

// Remove uma possível sessão antiga e permanente
localStorage.removeItem(CHAVE_USUARIO);

// Verifica se existe uma sessão ativa
function usuarioLogado() {
  return sessionStorage.getItem(CHAVE_USUARIO) !== null;
}

// Recupera os dados básicos do usuário
function obterUsuario() {
  const usuario = sessionStorage.getItem(CHAVE_USUARIO);

  return usuario ? JSON.parse(usuario) : null;
}

// Cria uma sessão após o cadastro
function cadastrarUsuario(nome, email) {
  const usuario = {
    nome: nome,
    email: email,
  };

  sessionStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));

  atualizarCabecalho();
}

// Cria uma sessão após o login
function fazerLogin(email) {
  const usuario = {
    nome: email.split("@")[0],
    email: email,
  };

  sessionStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));

  atualizarCabecalho();
}

// Encerra a sessão
function sairDaConta() {
  sessionStorage.removeItem(CHAVE_USUARIO);

  atualizarCabecalho();
}

// Atualiza o cabeçalho conforme o estado do usuário
function atualizarCabecalho() {
  const acoesVisitante = document.getElementById("acoes-visitante");
  const acoesUsuario = document.getElementById("acoes-usuario");

  if (!acoesVisitante || !acoesUsuario) return;

  if (usuarioLogado()) {
    acoesVisitante.style.display = "none";
    acoesUsuario.style.display = "flex";
  } else {
    acoesVisitante.style.display = "flex";
    acoesUsuario.style.display = "none";
  }

  // Atualiza os ícones do Lucide, se disponível
  if (window.lucide) {
    lucide.createIcons();
  }
}

// Verifica o estado ao carregar a página
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", atualizarCabecalho);
} else {
  atualizarCabecalho();
}

// Disponibiliza as funções para os outros arquivos JS
window.EconexAuth = {
  usuarioLogado,
  obterUsuario,
  cadastrarUsuario,
  fazerLogin,
  sairDaConta,
  atualizarCabecalho,
};
