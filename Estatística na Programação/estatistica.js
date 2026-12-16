const media = (...valores) => {
  if (valores.length === 0) {
    throw new RangeError("Informe ao menos um valor para calcular a média.");
  }

  const resultado =
    valores.reduce((total, valor) => total + valor, 0) / valores.length;
  console.log(`Média aritmética simples: ${resultado}`);
  return resultado;
};

const mediaPonderada = (...valores) => {
  if (valores.length === 0) {
    throw new RangeError("Informe ao menos um valor para calcular a média ponderada.");
  }

  const somaPesos = valores.reduce((total, valor) => total + valor.p, 0);
  if (somaPesos === 0) {
    throw new RangeError("A soma dos pesos deve ser diferente de zero.");
  }

  const somaPonderada = valores.reduce(
    (total, valor) => total + valor.n * valor.p,
    0,
  );
  const resultado = somaPonderada / somaPesos;
  console.log(`Média aritmética ponderada: ${resultado}`);
  return resultado;
};

const mediana = (...valores) => {
  if (valores.length === 0) {
    throw new RangeError("Informe ao menos um valor para calcular a mediana.");
  }

  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  const resultado =
    ordenados.length % 2 === 0
      ? (ordenados[meio - 1] + ordenados[meio]) / 2
      : ordenados[meio];

  console.log(`Mediana: ${resultado}`);
  return resultado;
};

const moda = (...valores) => {
  if (valores.length === 0) {
    throw new RangeError("Informe ao menos um valor para calcular a moda.");
  }

  const frequencias = new Map();
  valores.forEach((valor) => {
    frequencias.set(valor, (frequencias.get(valor) || 0) + 1);
  });

  let resultado = valores[0];
  let maiorFrequencia = 0;
  frequencias.forEach((frequencia, valor) => {
    if (frequencia > maiorFrequencia) {
      resultado = valor;
      maiorFrequencia = frequencia;
    }
  });

  console.log(`Moda: ${resultado}`);
  return resultado;
};

if (typeof document !== "undefined") {
  const lerNumeros = (texto) => {
    const partes = texto.split(",").map((parte) => parte.trim());
    if (partes.some((parte) => parte === "")) {
      throw new TypeError("Separe os valores por vírgula e informe todos eles.");
    }

    const valores = partes.map(Number);
    if (valores.some((valor) => !Number.isFinite(valor))) {
      throw new TypeError("Informe apenas valores numéricos válidos.");
    }
    return valores;
  };

  document.querySelectorAll("form[data-operation]").forEach((formulario) => {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const saida = formulario.querySelector("output");
      saida.removeAttribute("data-error");

      try {
        const entrada = new FormData(formulario).get("valores");
        let resultado;
        if (formulario.dataset.operation === "mediaPonderada") {
          const valores = String(entrada)
            .split(",")
            .map((parte) => parte.trim())
            .map((parte) => {
              const componentes = parte.split(":").map((item) => item.trim());
              if (componentes.length !== 2 || componentes.some((item) => item === "")) {
                throw new TypeError("Use o formato valor:peso, por exemplo 7:2.");
              }

              const [n, p] = componentes.map(Number);
              if (!Number.isFinite(n) || !Number.isFinite(p)) {
                throw new TypeError("Informe valores e pesos numéricos válidos.");
              }
              return { n, p };
            });
          resultado = mediaPonderada(...valores);
        } else {
          const valores = lerNumeros(String(entrada));
          resultado = formulario.dataset.operation === "media"
            ? media(...valores)
            : formulario.dataset.operation === "mediana"
              ? mediana(...valores)
              : moda(...valores);
        }
        saida.textContent = `Resultado: ${resultado}`;
      } catch (erro) {
        saida.dataset.error = "true";
        saida.textContent = erro.message;
      }
    });
  });
}
