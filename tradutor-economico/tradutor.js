document.addEventListener("DOMContentLoaded", () => {
  const links = document.querySelectorAll(".nav-tradutor-lista a");

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const destino = link.getAttribute("href");

      if (!destino || !destino.startsWith("#")) return;

      const secao = document.querySelector(destino);

      if (!secao) return;

      event.preventDefault();

      const inicio = window.scrollY;
      const fim = secao.getBoundingClientRect().top + window.scrollY - 90;
      const distancia = fim - inicio;
      const duracao = 1000;
      let tempoInicial = null;

      function animarRolagem(tempoAtual) {
        if (!tempoInicial) tempoInicial = tempoAtual;

        const progresso = Math.min((tempoAtual - tempoInicial) / duracao, 1);

        const movimento = easeInOutCubic(progresso);

        window.scrollTo(0, inicio + distancia * movimento);

        if (progresso < 1) {
          requestAnimationFrame(animarRolagem);
        }
      }

      requestAnimationFrame(animarRolagem);
    });
  });
});
