import { loadStoredValue, saveStoredValue } from "./storage.js";

const HISTORY_KEY = "nexus-calculator-history";
const MAX_HISTORY = 8;

export default function createHistory({ historyList, historyEmpty, formatValue }) {
  const storedHistory = loadStoredValue(HISTORY_KEY, []);
  let history = Array.isArray(storedHistory)
    ? storedHistory.filter((item) => item && typeof item.operation === "string" && typeof item.result === "string" && Number.isFinite(item.timestamp)).slice(0, MAX_HISTORY)
    : [];

  function render() {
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

  function add(operationText, result) {
    history.unshift({
      operation: operationText,
      result: formatValue(result),
      timestamp: Date.now()
    });
    history = history.slice(0, MAX_HISTORY);
    saveStoredValue(HISTORY_KEY, history);
    render();
  }

  function clear() {
    history = [];
    saveStoredValue(HISTORY_KEY, history);
    render();
  }

  return { add, clear, render };
}
