"use strict";

const OPERATIONS = Object.freeze({
  add: (left, right) => left + right,
  subtract: (left, right) => left - right,
  multiply: (left, right) => left * right,
  divide: (left, right) => {
    if (right === 0) {
      throw new RangeError("Não é possível dividir por zero.");
    }
    return left / right;
  }
});

function calculateOperation(left, operator, right) {
  const operation = OPERATIONS[operator];
  if (!Object.prototype.hasOwnProperty.call(OPERATIONS, operator) || !Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError("Operação ou valor inválido.");
  }
  const result = operation(left, right);
  if (!Number.isFinite(result)) {
    throw new RangeError("O resultado está fora do intervalo permitido.");
  }
  return Number(result.toPrecision(12));
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateOperation };
}

(function initializeCalculator() {
  if (typeof document === "undefined") {
    return;
  }

  const display = document.querySelector("#display");
  const expression = document.querySelector("#expression");
  const keypad = document.querySelector(".keypad");
  const historyList = document.querySelector("#history-list");
  const historyEmpty = document.querySelector("#history-empty");
  const themeToggle = document.querySelector("#theme-toggle");
  const clearHistoryButton = document.querySelector("#clear-history");
  const HISTORY_KEY = "nexus-calculator-history";
  const THEME_KEY = "nexus-calculator-theme";
  const MAX_HISTORY = 8;
  const MAX_DIGITS = 15;
  const OPERATOR_SYMBOLS = { add: "+", subtract: "−", multiply: "×", divide: "÷" };
  const formatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 10 });

  let currentValue = "0";
  let previousValue = null;
  let operator = null;
  let waitingForOperand = false;
  let errorState = false;
  let history = loadStoredValue(HISTORY_KEY, []);
  history = Array.isArray(history)
    ? history.filter((item) => item && typeof item.operation === "string" && typeof item.result === "string" && Number.isFinite(item.timestamp)).slice(0, MAX_HISTORY)
    : [];

  function loadStoredValue(key, fallback) {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : fallback;
    } catch (error) {
      console.warn(`Não foi possível ler ${key} do armazenamento local.`, error);
      return fallback;
    }
  }

  function saveStoredValue(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Não foi possível salvar ${key} no armazenamento local.`, error);
    }
  }

  function formatValue(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
      return "0";
    }
    return formatter.format(number).replace(/^-/, "−");
  }

  function formatInput(value) {
    if (value.endsWith(".")) {
      return `${formatValue(value.slice(0, -1))},`;
    }
    if (value === "-0" || value === "-") {
      return value === "-" ? "−" : "−0";
    }
    const parts = value.split(".");
    if (parts.length > 1 && parts[1].length > 10) {
      return formatValue(value);
    }
    const integer = parts[0] === "" || parts[0] === "-" ? `${parts[0]}0` : parts[0];
    const formattedInteger = formatter.format(Number(integer)).replace(/^-/, "−");
    return parts.length > 1 ? `${formattedInteger},${parts[1]}` : formattedInteger;
  }

  function render() {
    display.textContent = errorState ? "Erro" : formatInput(currentValue);
    display.classList.toggle("is-error", errorState);
    if (previousValue !== null && operator) {
      expression.textContent = `${formatValue(previousValue)} ${OPERATOR_SYMBOLS[operator]}`;
    } else if (expression.textContent === "") {
      expression.innerHTML = "&nbsp;";
    }
    keypad.querySelectorAll("[data-operator]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.operator === operator && waitingForOperand);
    });
  }

  function reset() {
    currentValue = "0";
    previousValue = null;
    operator = null;
    waitingForOperand = false;
    errorState = false;
    expression.innerHTML = "&nbsp;";
    render();
  }

  function inputDigit(digit) {
    if (errorState) {
      reset();
    }
    if (waitingForOperand) {
      currentValue = digit;
      waitingForOperand = false;
    } else if (
      currentValue.replace(/\D/g, "").length < MAX_DIGITS &&
      (!currentValue.includes(".") || currentValue.split(".")[1].length < 10)
    ) {
      currentValue = currentValue === "0" ? digit : currentValue + digit;
    }
    render();
  }

  function inputDecimal() {
    if (errorState) {
      reset();
    }
    if (waitingForOperand) {
      currentValue = "0.";
      waitingForOperand = false;
    } else if (!currentValue.includes(".")) {
      currentValue += ".";
    }
    render();
  }

  function showError(message) {
    currentValue = "0";
    previousValue = null;
    operator = null;
    waitingForOperand = false;
    errorState = true;
    expression.textContent = message;
    render();
    expression.textContent = message;
  }

  function chooseOperator(nextOperator) {
    if (errorState) {
      return;
    }
    const inputValue = Number(currentValue);
    if (previousValue !== null && operator && !waitingForOperand) {
      try {
        currentValue = String(calculateOperation(previousValue, operator, inputValue));
        previousValue = Number(currentValue);
      } catch (error) {
        showError(error.message);
        return;
      }
    } else if (previousValue === null) {
      previousValue = inputValue;
    }
    operator = nextOperator;
    waitingForOperand = true;
    expression.textContent = `${formatValue(previousValue)} ${OPERATOR_SYMBOLS[operator]}`;
    render();
  }

  function getPercentValue(value) {
    if (previousValue === null || !operator) {
      return value / 100;
    }
    if (operator === "add" || operator === "subtract") {
      return previousValue * value / 100;
    }
    return value / 100;
  }

  function inputPercent() {
    if (errorState || waitingForOperand) {
      return;
    }
    currentValue = String(Number(getPercentValue(Number(currentValue))));
    render();
  }

  function toggleSign() {
    if (errorState || currentValue === "0") {
      return;
    }
    currentValue = currentValue.startsWith("-") ? currentValue.slice(1) : `-${currentValue}`;
    render();
  }

  function deleteLastDigit() {
    if (errorState) {
      reset();
      return;
    }
    if (waitingForOperand) {
      waitingForOperand = false;
      currentValue = "0";
    } else {
      currentValue = currentValue.length <= 1 || (currentValue.length === 2 && currentValue.startsWith("-"))
        ? "0"
        : currentValue.slice(0, -1);
    }
    render();
  }

  function addToHistory(operationText, result) {
    history.unshift({
      operation: operationText,
      result: formatValue(result),
      timestamp: Date.now()
    });
    history = history.slice(0, MAX_HISTORY);
    saveStoredValue(HISTORY_KEY, history);
    renderHistory();
  }

  function renderHistory() {
    historyList.replaceChildren();
    historyEmpty.hidden = history.length > 0;
    history.forEach((item) => {
      const article = document.createElement("article");
      article.className = "history-item";
      const operationText = document.createElement("div");
      operationText.className = "history-operation";
      operationText.textContent = item.operation;
      const resultText = document.createElement("div");
      resultText.className = "history-result";
      resultText.textContent = `= ${item.result}`;
      const timeText = document.createElement("div");
      timeText.className = "history-time";
      timeText.textContent = new Date(item.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      article.append(operationText, resultText, timeText);
      historyList.append(article);
    });
    historyList.append(historyEmpty);
  }

  function calculateResult() {
    if (errorState || previousValue === null || !operator || waitingForOperand) {
      return;
    }
    const left = previousValue;
    const right = Number(currentValue);
    const symbol = OPERATOR_SYMBOLS[operator];
    const operationText = `${formatValue(left)} ${symbol} ${formatValue(right)}`;
    try {
      const result = calculateOperation(left, operator, right);
      currentValue = String(result);
      previousValue = null;
      operator = null;
      waitingForOperand = true;
      errorState = false;
      expression.textContent = `${operationText} =`;
      addToHistory(operationText, result);
      render();
    } catch (error) {
      showError(error.message);
    }
  }

  function setTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light-theme", isLight);
    themeToggle.setAttribute("aria-label", isLight ? "Alternar para tema escuro" : "Alternar para tema claro");
    document.querySelector('meta[name="theme-color"]').setAttribute("content", isLight ? "#f1f2f8" : "#090a12");
    saveStoredValue(THEME_KEY, theme);
  }

  function handleAction(action) {
    if (action === "clear") reset();
    if (action === "delete") deleteLastDigit();
    if (action === "decimal") inputDecimal();
    if (action === "percent") inputPercent();
    if (action === "sign") toggleSign();
    if (action === "equals") calculateResult();
  }

  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    if (button.dataset.digit !== undefined) {
      inputDigit(button.dataset.digit);
    } else if (button.dataset.operator) {
      chooseOperator(button.dataset.operator);
    } else if (button.dataset.action) {
      handleAction(button.dataset.action);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) {
      inputDigit(event.key);
    } else if (event.key === "." || event.key === ",") {
      inputDecimal();
    } else if (event.key === "+" || event.key === "-") {
      chooseOperator(event.key === "+" ? "add" : "subtract");
    } else if (event.key === "*" || event.key.toLowerCase() === "x") {
      chooseOperator("multiply");
    } else if (event.key === "/") {
      chooseOperator("divide");
    } else if (event.key === "%") {
      inputPercent();
    } else if (event.key === "Enter" || event.key === "=") {
      event.preventDefault();
      calculateResult();
    } else if (event.key === "Backspace") {
      deleteLastDigit();
    } else if (event.key === "Escape") {
      reset();
    }
  });

  themeToggle.addEventListener("click", () => {
    setTheme(document.body.classList.contains("light-theme") ? "dark" : "light");
  });

  clearHistoryButton.addEventListener("click", () => {
    history = [];
    saveStoredValue(HISTORY_KEY, history);
    renderHistory();
  });

  const storedTheme = loadStoredValue(THEME_KEY, "dark");
  setTheme(storedTheme === "light" ? "light" : "dark");
  renderHistory();
  render();
}());
