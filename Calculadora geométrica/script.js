// Cada função recebe as medidas necessárias e devolve somente a área calculada.
// Assim, a lógica matemática fica separada da interface.

function calcularAreaTriangulo(base, altura) {
  return (base * altura) / 2;
}

function calcularAreaRetangulo(base, altura) {
  return base * altura;
}

function calcularAreaQuadrado(lado) {
  return lado * lado;
}

function calcularAreaTrapezio(baseMaior, baseMenor, altura) {
  return ((baseMaior + baseMenor) * altura) / 2;
}

function calcularAreaCirculo(raio) {
  return 3.14 * raio * raio;
}

// Configuração dos rótulos, campos e cálculos de cada figura.
const formas = {
  triangulo: {
    nome: "triângulo",
    medidas: [
      { id: "base", rotulo: "Base" },
      { id: "altura", rotulo: "Altura" }
    ],
    calcular: calcularAreaTriangulo
  },
  retangulo: {
    nome: "retângulo",
    medidas: [
      { id: "base", rotulo: "Base" },
      { id: "altura", rotulo: "Altura" }
    ],
    calcular: calcularAreaRetangulo
  },
  quadrado: {
    nome: "quadrado",
    medidas: [
      { id: "lado", rotulo: "Lado" }
    ],
    calcular: calcularAreaQuadrado
  },
  trapezio: {
    nome: "trapézio",
    medidas: [
      { id: "base-maior", rotulo: "Base maior" },
      { id: "base-menor", rotulo: "Base menor" },
      { id: "altura", rotulo: "Altura" }
    ],
    calcular: calcularAreaTrapezio
  },
  circulo: {
    nome: "círculo",
    medidas: [
      { id: "raio", rotulo: "Raio" }
    ],
    calcular: calcularAreaCirculo
  }
};

// Guardamos referências aos elementos que serão atualizados na página.
const cartoesDeForma = document.querySelectorAll(".shape-card");
const formulario = document.querySelector("#calculator-form");
const camposDeMedida = document.querySelector("#measurement-fields");
const botaoCalcular = formulario.querySelector('[type="submit"]');
const instrucaoCalculadora = document.querySelector(".calculator__hint");
const mensagemResultado = document.querySelector("#result p");
const areaResultado = document.querySelector("#result");
const botaoLimparHistorico = document.querySelector("#clear-history");
const listaHistorico = document.querySelector("#history-list");
const mensagemHistoricoVazio = document.querySelector("#history-empty");

let formaSelecionada = null;
let historico = carregarHistorico();

function mostrarCampos(medidas) {
  camposDeMedida.replaceChildren();

  medidas.forEach((medida) => {
    const grupo = document.createElement("div");
    grupo.className = "field";

    const rotulo = document.createElement("label");
    rotulo.htmlFor = medida.id;
    rotulo.textContent = medida.rotulo;

    const campo = document.createElement("input");
    campo.id = medida.id;
    campo.name = medida.id;
    campo.type = "number";
    campo.min = "0.01";
    campo.step = "any";
    campo.required = true;
    campo.placeholder = "Digite o valor";

    campo.addEventListener("input", () => {
      campo.removeAttribute("aria-invalid");
    });

    grupo.append(rotulo, campo);
    camposDeMedida.append(grupo);
  });
}

function carregarHistorico() {
  try {
    const historicoSalvo = localStorage.getItem("geocalc-historico");
    const dados = historicoSalvo ? JSON.parse(historicoSalvo) : [];
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.error("Não foi possível carregar o histórico:", erro);
    return [];
  }
}

function salvarHistorico() {
  try {
    localStorage.setItem("geocalc-historico", JSON.stringify(historico));
  } catch (erro) {
    console.error("Não foi possível salvar o histórico:", erro);
    mostrarErro("O cálculo foi feito, mas o navegador não permitiu salvar o histórico.");
  }
}

function formatarArea(area) {
  return area.toLocaleString("pt-BR", {
    maximumFractionDigits: 2
  });
}

function mostrarErro(mensagem) {
  areaResultado.classList.add("result--error");
  mensagemResultado.textContent = mensagem;
}

function mostrarResultado(mensagem) {
  areaResultado.classList.remove("result--error");
  mensagemResultado.textContent = mensagem;
}

function atualizarHistorico() {
  listaHistorico.replaceChildren();
  mensagemHistoricoVazio.hidden = historico.length > 0;

  historico.forEach((item) => {
    const linha = document.createElement("li");
    linha.textContent = `${item.forma}: ${item.area} unidades²`;
    listaHistorico.append(linha);
  });
}

function selecionarForma(chaveDaForma) {
  const forma = formas[chaveDaForma];

  if (!forma) {
    return;
  }

  formaSelecionada = forma;
  mostrarCampos(forma.medidas);
  instrucaoCalculadora.textContent = `Informe as medidas do ${forma.nome}.`;
  mostrarResultado("Seu resultado aparecerá aqui.");
  botaoCalcular.disabled = false;

  cartoesDeForma.forEach((cartao) => {
    cartao.setAttribute(
      "aria-pressed",
      String(cartao.dataset.shape === chaveDaForma)
    );
  });
}

// O clique em cada cartão escolhe a figura e atualiza os campos do formulário.
cartoesDeForma.forEach((cartao) => {
  cartao.addEventListener("click", () => {
    selecionarForma(cartao.dataset.shape);
  });
});

// O evento submit calcula a área sem recarregar a página.
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  if (!formaSelecionada) {
    return;
  }

  const medidas = [];
  let campoInvalido = null;
  let medidaInvalida = null;

  formaSelecionada.medidas.forEach((medidaDaForma) => {
    const campo = formulario.elements.namedItem(medidaDaForma.id);
    const valor = Number(campo.value);

    if (campo.value.trim() === "" || !Number.isFinite(valor) || valor <= 0) {
      campo.setAttribute("aria-invalid", "true");
      if (!campoInvalido) {
        campoInvalido = campo;
        medidaInvalida = medidaDaForma;
      }
      medidas.push(null);
      return;
    }

    campo.removeAttribute("aria-invalid");
    medidas.push(valor);
  });

  if (campoInvalido) {
    mostrarErro(
      `Informe um valor válido e maior que zero para ${medidaInvalida.rotulo.toLowerCase()}.`
    );
    campoInvalido.focus();
    return;
  }

  const area = formaSelecionada.calcular(...medidas);
  const areaFormatada = formatarArea(area);

  mostrarResultado(
    `Área do ${formaSelecionada.nome}: ${areaFormatada} unidades².`
  );

  historico.unshift({
    forma: `Área do ${formaSelecionada.nome}`,
    area: areaFormatada
  });
  historico = historico.slice(0, 10);

  salvarHistorico();
  atualizarHistorico();
});

botaoLimparHistorico.addEventListener("click", () => {
  historico = [];
  localStorage.removeItem("geocalc-historico");
  atualizarHistorico();
  mostrarResultado("Histórico limpo.");
});

atualizarHistorico();
