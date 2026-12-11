"use strict";

const STORAGE_KEY = "nexus-tic-tac-toe";
const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];
const DEFAULT_NAMES = { X: "Jogador 1", O: "Jogador 2" };

const cells = Array.from(document.querySelectorAll(".cell"));
const playerForm = document.querySelector("#players-form");
const playerInputs = { X: document.querySelector("#player-x"), O: document.querySelector("#player-o") };
const elements = {
  turnSymbol: document.querySelector("#turn-symbol"),
  turnLabel: document.querySelector("#turn-label"),
  turnName: document.querySelector("#turn-name"),
  message: document.querySelector("#game-message"),
  nameX: document.querySelector("#display-name-x"),
  nameO: document.querySelector("#display-name-o"),
  cardX: document.querySelector("#player-card-x"),
  cardO: document.querySelector("#player-card-o"),
  scoreX: document.querySelector("#score-x"),
  scoreO: document.querySelector("#score-o"),
  winsX: document.querySelector("#wins-x"),
  winsO: document.querySelector("#wins-o"),
  draws: document.querySelector("#draw-count"),
  history: document.querySelector("#history-list"),
  historyCount: document.querySelector("#history-count"),
  round: document.querySelector("#round-number"),
  soundToggle: document.querySelector("#sound-toggle"),
  dialog: document.querySelector("#result-dialog"),
  dialogTitle: document.querySelector("#result-title"),
  dialogMessage: document.querySelector("#dialog-message"),
  dialogEyebrow: document.querySelector("#dialog-eyebrow"),
  dialogEmblem: document.querySelector("#dialog-emblem")
};

let players = { ...DEFAULT_NAMES };
let board = Array(9).fill(null);
let currentPlayer = "X";
let gameOver = false;
let soundEnabled = false;
let audioContext;
let matchNumber = 1;
let stats = loadStats();

function loadStats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") return { wins: Object.create(null), draws: 0, history: [] };
    const wins = Object.create(null);
    if (saved.wins && typeof saved.wins === "object") {
      Object.entries(saved.wins).forEach(([name, count]) => {
        if (Number.isInteger(count) && count >= 0) wins[name] = count;
      });
    }
    return {
      wins,
      draws: Number.isInteger(saved.draws) && saved.draws >= 0 ? saved.draws : 0,
      history: Array.isArray(saved.history) ? saved.history.slice(0, 8) : []
    };
  } catch (error) {
    console.warn("Não foi possível carregar o placar salvo.", error);
    return { wins: Object.create(null), draws: 0, history: [] };
  }
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (error) {
    console.warn("Não foi possível salvar o placar.", error);
    elements.message.textContent = "Placar atualizado nesta sessão, mas não foi possível salvá-lo.";
  }
}

function getWins(name) {
  return Number.isInteger(stats.wins[name]) ? stats.wins[name] : 0;
}

function renderStats() {
  elements.scoreX.textContent = getWins(players.X);
  elements.scoreO.textContent = getWins(players.O);
  elements.winsX.textContent = getWins(players.X);
  elements.winsO.textContent = getWins(players.O);
  elements.draws.textContent = stats.draws;
  elements.historyCount.textContent = stats.history.length;
  elements.history.replaceChildren();

  if (stats.history.length === 0) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "Sua primeira partida começa agora.";
    elements.history.append(empty);
    return;
  }

  stats.history.forEach((match) => {
    const item = document.createElement("li");
    const result = document.createElement("span");
    const badge = document.createElement("span");
    item.className = "history-item";
    result.className = "history-item__result";
    badge.className = `history-item__badge${match.draw ? " history-item__badge--draw" : ""}`;
    result.textContent = match.draw ? `${match.players.X} × ${match.players.O}` : match.winner;
    badge.textContent = match.draw ? "EMPATE" : `VITÓRIA ${match.symbol}`;
    item.append(result, badge);
    elements.history.append(item);
  });
}

function renderPlayers() {
  elements.nameX.textContent = players.X;
  elements.nameO.textContent = players.O;
  playerInputs.X.value = players.X;
  playerInputs.O.value = players.O;
  renderStats();
}

function renderTurn() {
  const isActive = !gameOver;
  elements.turnSymbol.textContent = currentPlayer;
  elements.turnSymbol.className = `turn-indicator__symbol symbol-${currentPlayer.toLowerCase()}`;
  elements.turnLabel.textContent = isActive ? "VEZ DE JOGAR" : "PARTIDA ENCERRADA";
  elements.turnName.textContent = isActive ? players[currentPlayer] : "Fim de jogo";
  elements.cardX.classList.toggle("is-active", isActive && currentPlayer === "X");
  elements.cardO.classList.toggle("is-active", isActive && currentPlayer === "O");
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const mark = board[index];
    cell.textContent = mark || "";
    cell.disabled = gameOver || mark !== null;
    cell.classList.toggle("is-x", mark === "X");
    cell.classList.toggle("is-o", mark === "O");
    cell.setAttribute("aria-label", `Casa ${index + 1}, ${mark ? `marcada com ${mark}` : "vazia"}`);
  });
}

function findWinningCombination() {
  return WINNING_COMBINATIONS.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) || null;
}

function isDraw() {
  return board.every((cell) => cell !== null) && !findWinningCombination();
}

function playTone(frequency, duration = 0.12) {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext = audioContext || new AudioContextClass();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.055, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function addHistory(result) {
  stats.history.unshift({ ...result, players: { ...players }, timestamp: Date.now() });
  stats.history = stats.history.slice(0, 8);
  saveStats();
  renderStats();
}

function finishWithWinner(symbol, combination) {
  gameOver = true;
  combination.forEach((index) => cells[index].classList.add("is-winner"));
  stats.wins[players[symbol]] = getWins(players[symbol]) + 1;
  addHistory({ winner: players[symbol], symbol, draw: false });
  elements.message.textContent = `${players[symbol]} venceu a partida!`;
  elements.dialog.classList.remove("is-draw");
  elements.dialogTitle.textContent = "VITÓRIA!";
  elements.dialogMessage.textContent = `${players[symbol]} conquistou a arena com ${symbol}.`;
  elements.dialogEyebrow.textContent = "JOGADA PERFEITA";
  elements.dialogEmblem.textContent = symbol;
  playTone(660, 0.25);
  renderBoard();
  renderTurn();
  elements.dialog.showModal();
}

function finishWithDraw() {
  gameOver = true;
  stats.draws += 1;
  addHistory({ winner: null, symbol: null, draw: true });
  elements.message.textContent = "Empate! A arena não teve um vencedor desta vez.";
  elements.dialog.classList.add("is-draw");
  elements.dialogTitle.textContent = "EMPATE";
  elements.dialogMessage.textContent = "Uma partida equilibrada até o último movimento.";
  elements.dialogEyebrow.textContent = "BATALHA EQUILIBRADA";
  elements.dialogEmblem.textContent = "＝";
  renderBoard();
  renderTurn();
  elements.dialog.showModal();
}

function handleMove(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (gameOver || board[index] !== null || !Number.isInteger(index)) return;

  board[index] = currentPlayer;
  playTone(currentPlayer === "X" ? 420 : 520);
  const combination = findWinningCombination();
  if (combination) {
    renderBoard();
    finishWithWinner(currentPlayer, combination);
    return;
  }
  if (isDraw()) {
    finishWithDraw();
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  elements.message.textContent = "Sua vez. Escolha uma casa livre.";
  renderBoard();
  renderTurn();
}

function resetGame({ updateRound = true } = {}) {
  board = Array(9).fill(null);
  currentPlayer = "X";
  gameOver = false;
  cells.forEach((cell) => cell.classList.remove("is-winner"));
  elements.message.textContent = "A arena está pronta. Faça seu primeiro movimento.";
  if (updateRound) {
    matchNumber += 1;
    elements.round.textContent = String(matchNumber).padStart(2, "0");
  }
  renderBoard();
  renderTurn();
}

function handlePlayerSetup(event) {
  event.preventDefault();
  const nameX = playerInputs.X.value.trim();
  const nameO = playerInputs.O.value.trim();
  if (!nameX || !nameO) {
    elements.message.textContent = "Informe o nome dos dois jogadores para continuar.";
    (nameX ? playerInputs.O : playerInputs.X).focus();
    return;
  }

  players = { X: nameX, O: nameO };
  renderPlayers();
  resetGame();
}

cells.forEach((cell) => cell.addEventListener("click", handleMove));
playerForm.addEventListener("submit", handlePlayerSetup);
document.querySelector("#restart-button").addEventListener("click", () => resetGame());
document.querySelector("#new-game-button").addEventListener("click", () => {
  if (elements.dialog.open) elements.dialog.close();
  resetGame();
});
document.querySelector("#dialog-close").addEventListener("click", () => elements.dialog.close());
document.querySelector("#dialog-rematch").addEventListener("click", () => {
  elements.dialog.close();
  resetGame();
});
elements.dialog.addEventListener("click", (event) => {
  if (event.target === elements.dialog) elements.dialog.close();
});
elements.soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  elements.soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  if (soundEnabled) playTone(590, 0.1);
});

renderPlayers();
renderBoard();
renderTurn();
