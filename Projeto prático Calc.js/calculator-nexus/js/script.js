import { calculateOperation, OPERATOR_SYMBOLS } from "./calculations.js";
import createHistory from "./history.js";
import initializeTheme from "./theme.js";

const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");
const historyList = document.querySelector("#history-list");
const historyEmpty = document.querySelector("#history-empty");
const themeToggle = document.querySelector("#theme-toggle");
const clearHistoryButton = document.querySelector("#clear-history");
const MAX_DIGITS = 15;
const formatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 10 });

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;
let errorState = false;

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

const history = createHistory({ historyList, historyEmpty, formatValue });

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
    history.add(operationText, result);
    render();
  } catch (error) {
    showError(error.message);
  }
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

clearHistoryButton.addEventListener("click", history.clear);
initializeTheme(themeToggle);
history.render();
render();
