/* =====================================================
   GRÁFICOS + SIMULADOR DE INFLAÇÃO | ECONEX
   Dados: Banco Central do Brasil (SGS) e IBGE
   ===================================================== */

/* ---------- Valores de reserva (se a API falhar) ---------- */
let selicAtual = 13.75;

/* ---------- Cores (vêm das variáveis do style.css) ---------- */
const estilos = getComputedStyle(document.documentElement);
const cor = (nome, reserva) => estilos.getPropertyValue(nome).trim() || reserva;

const COR_LARANJA = cor("--laranja", "#ff7f3e");
const COR_AZUL = cor("--azul", "#1764d9");
const COR_AZUL_ESCURO = cor("--azul-escuro", "#2a5494");
const COR_AQUA = cor("--aqua", "#15b4bd");
const COR_ALERTA = "#d64545";

/* ---------- Padrões do Chart.js ---------- */
if (window.Chart) {
  Chart.defaults.font.family = '"Manrope", sans-serif';
  Chart.defaults.font.size = 13;
  Chart.defaults.color = COR_AZUL_ESCURO;
  Chart.defaults.maintainAspectRatio = false;

  // Quem pediu menos movimento no sistema não vê animação
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Chart.defaults.animation = false;
  }
}

/* ---------- Utilidades ---------- */
const MESES = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const num = (n, casas = 2) =>
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });

const moeda = (n) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

function dataParaBR(data) {
  const d = String(data.getDate()).padStart(2, "0");
  const m = String(data.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}/${data.getFullYear()}`;
}

function anosAtras(qtd) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - qtd);
  return d;
}

function rotuloMes(dataBR) {
  const [, mes, ano] = dataBR.split("/");
  return `${MESES[Number(mes) - 1]}/${ano.slice(2)}`;
}

async function buscarSerie(codigo, parametros, tentativas = 2) {
  const separador = parametros.includes("?") ? "&" : "?";

  // Evita respostas antigas do cache
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados${parametros}${separador}_=${Date.now()}`;

  for (let t = 1; t <= tentativas; t++) {
    try {
      const resposta = await fetch(url, {
        cache: "no-store",
      });

      if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} ao buscar a série ${codigo}`);
      }

      const dados = await resposta.json();

      if (!Array.isArray(dados)) {
        throw new Error(`Resposta inválida da série ${codigo}`);
      }

      return dados;
    } catch (erro) {
      console.error(`Tentativa ${t} - Série ${codigo}:`, erro);

      if (t === tentativas) throw erro;

      await new Promise((ok) => setTimeout(ok, 800 * t));
    }
  }
}

function mostrarErro(idCanvas) {
  const canvas = document.getElementById(idCanvas);
  if (!canvas) return;
  canvas.parentElement.innerHTML =
    '<p class="grafico-erro">Não foi possível carregar os dados agora. Tente novamente mais tarde.</p>';
}

function registrarFonte(idCanvas, texto) {
  const legenda = document
    .getElementById(idCanvas)
    ?.closest("figure")
    ?.querySelector("figcaption");
  if (legenda) {
    legenda.insertAdjacentHTML(
      "beforeend",
      `<br /><strong>Fonte e período:</strong> ${texto}`,
    );
  }
}

/* =====================================================
   GRÁFICO 1: IPCA
   ===================================================== */
async function graficoIPCA() {
  const canvas = document.getElementById("grafico-ipca");
  if (!canvas) return;

  try {
    // 36 meses, para poder calcular o acumulado dos 24 últimos
    const inicio = dataParaBR(anosAtras(3));
    const fim = dataParaBR(new Date());

    const dados = await buscarSerie(
      433,
      `?formato=json&dataInicial=${inicio}&dataFinal=${fim}`,
    );

    const mensal = dados.map((d) => parseFloat(d.valor));

    // Acumulado em 12 meses = produto dos 12 últimos fatores (1 + taxa)
    const acumulado = mensal.map((_, i) => {
      if (i < 11) return null;
      const fator = mensal
        .slice(i - 11, i + 1)
        .reduce((f, v) => f * (1 + v / 100), 1);
      return (fator - 1) * 100;
    });

    const ultimos24 = (lista) => lista.slice(-24);
    const rotulos = ultimos24(dados.map((d) => rotuloMes(d.data)));

    new Chart(canvas, {
      type: "bar",
      data: {
        labels: rotulos,
        datasets: [
          {
            type: "line",
            label: "Acumulado em 12 meses (%)",
            data: ultimos24(acumulado),
            borderColor: COR_LARANJA,
            backgroundColor: COR_LARANJA,
            borderWidth: 3,
            tension: 0.3,
            pointRadius: 2,
            order: 1,
          },
          {
            type: "line",
            label: "Meta (3,00%)",
            data: rotulos.map(() => 3),
            borderColor: COR_AQUA,
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            order: 2,
          },
          {
            type: "line",
            label: "Teto da tolerância (4,50%)",
            data: rotulos.map(() => 4.5),
            borderColor: COR_ALERTA,
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            order: 3,
          },
          {
            type: "bar",
            label: "IPCA mensal (%)",
            data: ultimos24(mensal),
            backgroundColor: COR_AZUL,
            order: 4,
          },
        ],
      },
      options: {
        responsive: true,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: (c) => `${c.dataset.label}: ${num(c.parsed.y)}%`,
            },
          },
        },
        scales: { y: { ticks: { callback: (v) => `${num(v, 1)}%` } } },
      },
    });

    // O cenário "Atual" do simulador usa o acumulado mais recente
    definirIPCAAtual(acumulado[acumulado.length - 1]);

    registrarFonte(
      "grafico-ipca",
      `IBGE, via Banco Central (SGS 433), de ${rotulos[0]} a ${rotulos[rotulos.length - 1]}. Unidade: % ao mês e % acumulado em 12 meses.`,
    );
  } catch (erro) {
    console.error(erro);
    mostrarErro("grafico-ipca");
  }
}

/* =====================================================
   GRÁFICO 2: SELIC (escada)
   ===================================================== */

async function graficoSelic() {
  const canvas = document.getElementById("grafico-selic");
  if (!canvas) return;

  try {
    const dados = await buscarSerie(
      432,
      `?formato=json&dataInicial=${dataParaBR(anosAtras(5))}&dataFinal=${dataParaBR(new Date())}`,
    );

    const paraTempo = (dataBR) => {
      const [d, m, a] = dataBR.split("/").map(Number);
      return new Date(a, m - 1, d).getTime();
    };

    // Guarda somente os dias em que a Selic mudou e o último dia.
    const degraus = [];

    dados.forEach((d, i) => {
      const y = parseFloat(d.valor);
      const ultimo = i === dados.length - 1;

      if (!degraus.length || degraus[degraus.length - 1].y !== y || ultimo) {
        degraus.push({
          x: paraTempo(d.data),
          y,
        });
      }
    });

    // Verifica se existem dados disponíveis.
    if (degraus.length === 0) {
      throw new Error("Não existem dados disponíveis para a Selic.");
    }

    new Chart(canvas, {
      type: "line",

      data: {
        datasets: [
          {
            label: "Meta Selic (% ao ano)",
            data: degraus,
            stepped: "after",
            borderColor: COR_LARANJA,
            backgroundColor: COR_LARANJA,
            borderWidth: 3,
            pointRadius: 0,
            pointHoverRadius: 5,
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
          mode: "nearest",
          intersect: false,
        },

        plugins: {
          legend: {
            display: false,
          },

          tooltip: {
            callbacks: {
              title: (itens) =>
                new Date(itens[0].parsed.x).toLocaleDateString("pt-BR"),

              label: (c) => `Meta Selic: ${num(c.parsed.y)}% ao ano`,
            },
          },
        },

        scales: {
          // Eixo horizontal: datas.
          x: {
            type: "linear",

            min: degraus[0].x,
            max: degraus[degraus.length - 1].x,
            bounds: "data",

            ticks: {
              maxTicksLimit: 7,
              autoSkip: true,

              callback: (v) =>
                new Date(Number(v)).toLocaleDateString("pt-BR", {
                  month: "short",
                  year: "2-digit",
                }),
            },
          },

          // Eixo vertical: percentual da Selic.
          y: {
            ticks: {
              callback: (v) => `${num(v, 1)}%`,
            },
          },
        },
      },
    });

    // A Selic mais recente alimenta o simulador.
    definirSelicAtual(degraus[degraus.length - 1].y);

    registrarFonte(
      "grafico-selic",
      `Copom/Banco Central (SGS 432), de ${dataParaBR(anosAtras(5))} a ${dataParaBR(new Date())}. Unidade: % ao ano.`,
    );
  } catch (erro) {
    console.error(erro);
    mostrarErro("grafico-selic");
  }
}

/* =====================================================
   GRÁFICO 3: PIB (preenchido por você)
   Fonte: IBGE, Contas Nacionais Trimestrais.
   Copie da "Tabela I.1" do caderno do trimestre mais recente
   a linha "Trimestre / trimestre imediatamente anterior
   (com ajuste sazonal)".
   ===================================================== */

const PIB_TRIMESTRAL = [
  { periodo: "3T25", variacao: 0.8 },
  { periodo: "4T25", variacao: 0.1 },
  { periodo: "1T26", variacao: 1.0 },
  { periodo: "2T26", variacao: 0.3 },
  { periodo: "3T26", variacao: -0.4 },
];

function graficoPIB() {
  const canvas = document.getElementById("grafico-pib");
  if (!canvas) return;

  try {
    if (PIB_TRIMESTRAL.some((t) => t.variacao === null)) {
      console.warn(
        "PIB: preencha as variações que estão como null em PIB_TRIMESTRAL.",
      );
    }

    new Chart(canvas, {
      type: "bar",
      data: {
        labels: PIB_TRIMESTRAL.map((t) => t.periodo),
        datasets: [
          {
            label: "PIB (% frente ao trimestre anterior)",
            data: PIB_TRIMESTRAL.map((t) => t.variacao),
            backgroundColor: PIB_TRIMESTRAL.map((t) =>
              t.variacao !== null && t.variacao < 0 ? COR_LARANJA : COR_AZUL,
            ),
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) =>
                `${num(c.parsed.y, 1)}% frente ao trimestre anterior`,
            },
          },
        },
        scales: {
          y: {
            suggestedMin: -1,
            suggestedMax: 1.5,
            ticks: { callback: (v) => `${num(v, 1)}%` },
            // destaca a linha do zero
            grid: {
              color: (ctx) =>
                ctx.tick.value === 0 ? COR_AZUL_ESCURO : "rgba(0, 0, 0, 0.1)",
              lineWidth: (ctx) => (ctx.tick.value === 0 ? 2 : 1),
            },
          },
        },
      },
    });

    registrarFonte(
      "grafico-pib",
      "IBGE, Contas Nacionais Trimestrais, 3º trimestre de 2026. Unidade: % frente ao trimestre anterior, com ajuste sazonal.",
    );
  } catch (erro) {
    console.error(erro);
    mostrarErro("grafico-pib");
  }
}

/* =====================================================
   GRÁFICO 4: DÓLAR (média mensal)
   ===================================================== */

async function graficoDolar() {
  const canvas = document.getElementById("grafico-dolar");
  if (!canvas) return;

  try {
    const dados = await buscarSerie(
      1,
      `?formato=json&dataInicial=${dataParaBR(anosAtras(3))}&dataFinal=${dataParaBR(new Date())}`,
    );

    // Agrupa as cotações diárias por mês.
    const porMes = {};

    dados.forEach((d) => {
      const [, mes, ano] = d.data.split("/");
      const valor = parseFloat(d.valor);

      // Ignora valores inválidos.
      if (!Number.isFinite(valor)) return;

      const chave = `${ano}-${mes}`;

      (porMes[chave] ??= []).push(valor);
    });

    // Ordena os meses cronologicamente.
    const chaves = Object.keys(porMes).sort();

    if (chaves.length === 0) {
      throw new Error("Não existem dados disponíveis para o dólar.");
    }

    // Calcula a média mensal.
    const medias = chaves.map((c) => {
      const valores = porMes[c];

      return valores.reduce((soma, v) => soma + v, 0) / valores.length;
    });

    // Formata os rótulos dos meses.
    const rotulos = chaves.map((c) => {
      const [ano, mes] = c.split("-");

      return `${MESES[Number(mes) - 1]}/${ano.slice(2)}`;
    });

    // Verifica se o último mês está incompleto.
    const hoje = new Date();
    const ultimoMes = chaves[chaves.length - 1];
    const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;

    const mesParcial = ultimoMes === mesAtual;

    new Chart(canvas, {
      type: "line",

      data: {
        labels: rotulos,

        datasets: [
          {
            label: "Dólar (média mensal)",
            data: medias,

            borderColor: COR_LARANJA,
            backgroundColor: COR_LARANJA,

            borderWidth: 3,
            tension: 0.25,

            pointRadius: medias.map((_, i) =>
              i === medias.length - 1 ? 5 : 2,
            ),

            pointHoverRadius: 6,

            pointBackgroundColor: medias.map((_, i) =>
              i === medias.length - 1 && mesParcial ? "#FFFFFF" : COR_LARANJA,
            ),

            pointBorderWidth: medias.map((_, i) =>
              i === medias.length - 1 && mesParcial ? 3 : 0,
            ),

            pointBorderColor: COR_LARANJA,
          },
        ],
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
          mode: "index",
          intersect: false,
        },

        plugins: {
          legend: {
            display: false,
          },

          tooltip: {
            callbacks: {
              title: (itens) => {
                const indice = itens[0].dataIndex;

                return mesParcial && indice === medias.length - 1
                  ? `${rotulos[indice]} (parcial)`
                  : rotulos[indice];
              },

              label: (c) => `Média: R$ ${num(c.parsed.y)} por US$`,
            },
          },
        },

        scales: {
          x: { ticks: { maxTicksLimit: 12, maxRotation: 0 } },
          y: { ticks: { callback: (v) => `R$ ${num(v)}` } },
        },
      },
    });

    registrarFonte(
      "grafico-dolar",
      `Banco Central (SGS 1, PTAX), média mensal calculada a partir das cotações diárias, de ${rotulos[0]} a ${rotulos[rotulos.length - 1]}${mesParcial ? " (último mês parcial)" : ""}. Unidade: R$ por US$.`,
    );
  } catch (erro) {
    console.error("Erro ao carregar gráfico do dólar:", erro);
    mostrarErro("grafico-dolar");
  }
}

/* =====================================================
   SIMULADOR DE INFLAÇÃO
   Parado:    valor ÷ (1 + inflação)^anos
   Protegido: valor × ((1 + Selic) ÷ (1 + inflação))^anos
   (simulação educativa: sem impostos, taxas ou risco)
   ===================================================== */
function definirSelicAtual(valor) {
  selicAtual = valor;
  const rotulo = document.getElementById("selic-atual");
  if (rotulo) rotulo.textContent = num(valor);
  calcularSimulador();
}

function definirIPCAAtual(valor) {
  const radio = document.getElementById("cenario-atual");
  const rotulo = document.getElementById("cenario-atual-texto");
  if (radio) radio.value = String(valor);
  if (rotulo) rotulo.innerHTML = `Atual<br />${num(valor)}% a.a.`;
  calcularSimulador();
}

function atualizarPreenchimento(campo) {
  const min = Number(campo.min);
  const max = Number(campo.max);
  const percentual = ((Number(campo.value) - min) / (max - min)) * 100;
  campo.style.setProperty("--preenchimento", `${percentual}%`);
}

function calcularSimulador() {
  const form = document.querySelector(".simulador-controles");
  const campoValor = document.getElementById("valor");
  const campoAnos = document.getElementById("anos");

  if (!form || !campoValor || !campoAnos) {
    console.warn(
      'Simulador: confira o <form class="simulador-controles"> e os campos com id="valor" e id="anos".',
    );
    return;
  }

  // Trilho colorido dos controles deslizantes
  atualizarPreenchimento(campoValor);
  atualizarPreenchimento(campoAnos);

  const valor = Number(campoValor.value);
  const anos = Number(campoAnos.value);
  const marcado = form.querySelector('input[name="cenario"]:checked');
  const inflacao = (marcado ? Number(marcado.value) : 4.58) / 100;
  const juros = selicAtual / 100;

  // Poder de compra real depois de "anos"
  const parado = valor / Math.pow(1 + inflacao, anos);
  const protegido = valor * Math.pow((1 + juros) / (1 + inflacao), anos);

  const pctParado = (parado / valor) * 100;
  const pctProtegido = (protegido / valor) * 100;

  // Escala fixa das barras: de 0% a 200% do poder original
  const ESCALA = 200;
  const textoAnos = `${anos} ${anos === 1 ? "ano" : "anos"}`;

  const texto = (id, conteudo) => {
    const el = document.getElementById(id);
    if (el) el.textContent = conteudo;
    else console.warn(`Simulador: falta o id "${id}" no HTML.`);
  };

  const barra = (id, pct) => {
    const el = document.getElementById(id);
    if (el) el.style.width = `${Math.min(100, (pct / ESCALA) * 100)}%`;
    else console.warn(`Simulador: falta o id "${id}" no HTML.`);
  };

  texto("valor-saida", moeda(valor));
  texto("anos-saida", textoAnos);
  texto("res-anos", textoAnos);
  texto("res-anos-2", textoAnos);
  texto("res-parado", moeda(parado));
  texto("res-perda", moeda(valor - parado));
  texto("res-protegido", moeda(protegido));
  texto("res-ganho", moeda(protegido - parado));
  texto("pct-parado", `${num(pctParado, 0)}% do poder original`);
  texto("pct-protegido", `${num(pctProtegido, 0)}% do poder original`);

  barra("barra-parado", pctParado);
  barra("barra-protegido", pctProtegido);
}
function iniciarSimulador() {
  const form = document.querySelector(".simulador-controles");
  if (!form) return;

  form.addEventListener("input", calcularSimulador);
  form.addEventListener("submit", (e) => e.preventDefault());
  calcularSimulador();
}

/* =====================================================
   MENU DO CELULAR
   ===================================================== */
function iniciarMenu() {
  const botao = document.querySelector(".menu-botao");
  const cabecalho = document.querySelector(".cabecalho");
  if (!botao || !cabecalho) return;

  botao.addEventListener("click", () => {
    const aberto = cabecalho.classList.toggle("menu-aberto");
    botao.setAttribute("aria-expanded", aberto);
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
}

/* ---------- Início ---------- */
iniciarMenu();
iniciarSimulador();
graficoIPCA();
graficoSelic();
graficoPIB();
graficoDolar();
