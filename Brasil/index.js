const DADOS = {
  exportacoes: {
    descricao:
      "As <strong>exportações</strong> são bens e serviços produzidos no Brasil e vendidos a outros países. Nossa pauta é fortemente impulsionada pelo agronegócio, indústria extrativa e manufaturados selecionados (como aeronaves e motores).",
    itens: [
      {
        nome: "1. Soja e Derivados (Grãos, Farelo, Óleo)",
        valor: "~16% da pauta",
        largura: 82,
      },
      {
        nome: "2. Óleos Brutos de Petróleo e Combustíveis",
        valor: "~13% da pauta",
        largura: 70,
      },
      {
        nome: "3. Minério de Ferro e Concentrados",
        valor: "~9% da pauta",
        largura: 56,
      },
      {
        nome: "4. Açúcar, Carnes, Café, Celulose e Aeronaves",
        valor: "~22% combinados",
        largura: 56,
      },
    ],
  },
  importacoes: {
    descricao:
      "As <strong>importações</strong> são produtos comprados do exterior para abastecer nossas indústrias, o agronegócio e o consumo das famílias. Sem importações, a agricultura e as fábricas brasileiras pararam por falta de insumos.",
    itens: [
      {
        nome: "1. Máquinas, Equipamentos e Motores Industriais",
        valor: "~18% da pauta",
        largura: 84,
      },
      {
        nome: "2. Produtos Químicos, Farmacêuticos e Medicamentos",
        valor: "~15% da pauta",
        largura: 72,
      },
      {
        nome: "3. Adubos e Fertilizantes (Essenciais para o Agro)",
        valor: "~8% da pauta",
        largura: 56,
      },
      {
        nome: "4. Semicondutores, Eletrônicos e Óleo Diesel",
        valor: "~14% combinados",
        largura: 58,
      },
    ],
  },
};

// ---------- ELEMENTOS ----------
const painel = document.querySelector(".painel-pauta");
const abas = painel.querySelectorAll(".aba");
const descricao = painel.querySelector(".pauta-descricao");
const lista = painel.querySelector(".pauta-lista");

// ---------- DESENHA O CONTEÚDO DE UMA ABA ----------
function mostrar(tipo) {
  const { descricao: texto, itens } = DADOS[tipo];

  painel.dataset.estado = tipo; // o CSS troca as cores por causa disso
  descricao.innerHTML = texto;

  lista.innerHTML = itens
    .map(
      (item) => `
      <li class="pauta-item">
        <div class="pauta-item-topo">
          <span class="pauta-item-nome">${item.nome}</span>
          <span class="pauta-item-valor">${item.valor}</span>
        </div>
        <div class="barra"><div class="barra-cheia" data-largura="${item.largura}"></div></div>
      </li>`,
    )
    .join("");

  // desenha com largura 0 e só então anima até o valor final
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      lista.querySelectorAll(".barra-cheia").forEach((barra) => {
        barra.style.width = barra.dataset.largura + "%";
      });
    });
  });

  abas.forEach((aba) => {
    aba.setAttribute("aria-selected", aba.dataset.alvo === tipo);
  });
}

// ---------- CLIQUE NAS ABAS ----------
abas.forEach((aba) => {
  aba.addEventListener("click", () => mostrar(aba.dataset.alvo));
});

// ---------- SETAS DO TECLADO (← →) ----------
painel.querySelector(".abas").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const proxima = e.key === "ArrowRight" ? abas[1] : abas[0];
  proxima.focus();
  mostrar(proxima.dataset.alvo);
});

// ---------- ESTADO INICIAL ----------
mostrar("exportacoes");
