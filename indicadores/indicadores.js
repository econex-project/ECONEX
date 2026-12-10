/* ===== Linhas aparecendo ao rolar ===== */
const observadorRevelar = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observadorRevelar.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.15 },
);

document
  .querySelectorAll(".revelar")
  .forEach((el) => observadorRevelar.observe(el));

/* ===== Filtro ativo acompanhando a rolagem ===== */
const filtros = document.querySelectorAll(".filtro");

function ativarFiltro(href) {
  filtros.forEach((filtro) => {
    const ativo = filtro.getAttribute("href") === href;
    filtro.classList.toggle("filtro-ativo", ativo);

    if (ativo) {
      filtro.setAttribute("aria-current", "location");
    } else {
      filtro.removeAttribute("aria-current");
    }
  });
}

const observadorFiltro = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        const alvo = entrada.target.classList.contains("item-indicador")
          ? "#" + entrada.target.id
          : "#indicadores";
        ativarFiltro(alvo);
      }
    });
  },
  { rootMargin: "-40% 0px -50% 0px" },
);

const hero = document.querySelector(".apresentacao");
if (hero) observadorFiltro.observe(hero);

document
  .querySelectorAll(".item-indicador")
  .forEach((linha) => observadorFiltro.observe(linha));

/* Menu do celular */
const botaoMenu = document.querySelector(".menu-botao");
const cabecalho = document.querySelector(".cabecalho");

if (botaoMenu && cabecalho) {
  botaoMenu.addEventListener("click", () => {
    const aberto = cabecalho.classList.toggle("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", aberto);
    botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
}
