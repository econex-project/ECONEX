const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".revelar").forEach((el) => observador.observe(el));

function animarContador(el) {
  const alvo = parseFloat(el.dataset.valor);
  const sufixo = el.dataset.sufixo || "";
  const duracao = 1500; // em milissegundos
  const inicio = performance.now();

  function passo(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const suave = 1 - Math.pow(1 - progresso, 3); // começa rápido e desacelera
    const atual = alvo * suave;

    el.textContent =
      atual.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + sufixo;

    if (progresso < 1) requestAnimationFrame(passo);
  }

  requestAnimationFrame(passo);
}

const faixa = document.querySelector(".dados-economicos");

if (faixa) {
  const reduzirMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const observadorFaixa = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          if (!reduzirMovimento) {
            faixa.querySelectorAll("[data-valor]").forEach(animarContador);
          }
          observadorFaixa.unobserve(faixa);
        }
      });
    },
    { threshold: 0.5 },
  );

  observadorFaixa.observe(faixa);
}
