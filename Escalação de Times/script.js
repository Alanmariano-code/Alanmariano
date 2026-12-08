"use strict";

const STORAGE_KEY = "football-squad-manager-v1";
const FORMATIONS = {
  "4-3-3": [3, 3, 4, 1],
  "4-4-2": [2, 4, 4, 1],
  "4-2-3-1": [1, 3, 2, 4, 1],
  "3-5-2": [2, 5, 3, 1],
  "4-1-4-1": [1, 4, 1, 4, 1]
};
const POSITION_NAMES = {
  GK: "Goleiro",
  ZAG: "Zagueiro",
  LD: "Lateral-direito",
  LE: "Lateral-esquerdo",
  VOL: "Volante",
  MC: "Meio-campista",
  MEI: "Meia-atacante",
  PD: "Ponta-direita",
  PE: "Ponta-esquerda",
  ATA: "Atacante"
};
const VALID_POSITIONS = new Set(Object.keys(POSITION_NAMES));
const NATIONALITY_FLAGS = {
  Argentina: "🇦🇷",
  Portugal: "🇵🇹",
  Brasil: "🇧🇷",
  França: "🇫🇷",
  Noruega: "🇳🇴",
  Egito: "🇪🇬",
  Bélgica: "🇧🇪",
  Croácia: "🇭🇷",
  Inglaterra: "🇬🇧",
  Polônia: "🇵🇱",
  Alemanha: "🇩🇪",
  Espanha: "🇪🇸"
};
const DEFAULT_PLAYERS = [
  { id: "legend-lionel-messi", name: "Lionel Messi", number: 10, position: "ATA", nationality: "Argentina", age: 39, photo: "assets/images/players/messi.jpg", source: "legend-seed" },
  { id: "legend-cristiano-ronaldo", name: "Cristiano Ronaldo", number: 7, position: "ATA", nationality: "Portugal", age: 41, photo: "assets/images/players/cristiano-ronaldo.jpg", source: "legend-seed" },
  { id: "legend-neymar-jr", name: "Neymar Jr.", number: 10, position: "MEI", nationality: "Brasil", age: 34, photo: "assets/images/players/neymar.jpg", source: "legend-seed" },
  { id: "legend-kylian-mbappe", name: "Kylian Mbappé", number: 9, position: "ATA", nationality: "França", age: 27, photo: "assets/images/players/kylian-mbappe.jpg", source: "legend-seed" },
  { id: "legend-erling-haaland", name: "Erling Haaland", number: 9, position: "ATA", nationality: "Noruega", age: 26, photo: "assets/images/players/erling-haaland.jpg", source: "legend-seed" },
  { id: "legend-vinicius-junior", name: "Vinícius Júnior", number: 7, position: "PE", nationality: "Brasil", age: 26, photo: "assets/images/players/vinicius-junior.jpg", source: "legend-seed" },
  { id: "legend-mohamed-salah", name: "Mohamed Salah", number: 11, position: "PD", nationality: "Egito", age: 34, photo: "assets/images/players/mohamed-salah.jpg", source: "legend-seed" },
  { id: "legend-kevin-de-bruyne", name: "Kevin De Bruyne", number: 17, position: "MC", nationality: "Bélgica", age: 35, photo: "assets/images/players/kevin-de-bruyne.jpg", source: "legend-seed" },
  { id: "legend-luka-modric", name: "Luka Modrić", number: 10, position: "MC", nationality: "Croácia", age: 41, photo: "assets/images/players/luka-modric.jpg", source: "legend-seed" },
  { id: "legend-jude-bellingham", name: "Jude Bellingham", number: 5, position: "MEI", nationality: "Inglaterra", age: 23, photo: "assets/images/players/jude-bellingham.jpg", source: "legend-seed" },
  { id: "legend-robert-lewandowski", name: "Robert Lewandowski", number: 9, position: "ATA", nationality: "Polônia", age: 38, photo: "assets/images/players/robert-lewandowski.jpg", source: "legend-seed" },
  { id: "legend-harry-kane", name: "Harry Kane", number: 9, position: "ATA", nationality: "Inglaterra", age: 33, photo: "assets/images/players/harry-kane.jpg", source: "legend-seed" },
  { id: "legend-karim-benzema", name: "Karim Benzema", number: 9, position: "ATA", nationality: "França", age: 38, photo: "assets/images/players/karim-benzema.jpg", source: "legend-seed" },
  { id: "legend-ronaldinho-gaucho", name: "Ronaldinho Gaúcho", number: 10, position: "MEI", nationality: "Brasil", age: 46, photo: "assets/images/players/ronaldinho-gaucho.jpg", source: "legend-seed" },
  { id: "legend-ronaldo-fenomeno", name: "Ronaldo Fenômeno", number: 9, position: "ATA", nationality: "Brasil", age: 50, photo: "assets/images/players/ronaldo-fenomeno.jpg", source: "legend-seed" },
  { id: "legend-zinedine-zidane", name: "Zinedine Zidane", number: 10, position: "MEI", nationality: "França", age: 54, photo: "assets/images/players/zinedine-zidane.jpg", source: "legend-seed" },
  { id: "legend-david-beckham", name: "David Beckham", number: 7, position: "MC", nationality: "Inglaterra", age: 51, photo: "assets/images/players/david-beckham.jpg", source: "legend-seed" },
  { id: "legend-diego-maradona", name: "Diego Maradona", number: 10, position: "MEI", nationality: "Argentina", age: 60, photo: "assets/images/players/diego-maradona.jpg", source: "legend-seed", deceased: true },
  { id: "legend-pele", name: "Pelé", number: 10, position: "ATA", nationality: "Brasil", age: 82, photo: "assets/images/players/pele.jpg", source: "legend-seed", deceased: true },
  { id: "legend-manuel-neuer", name: "Manuel Neuer", number: 1, position: "GK", nationality: "Alemanha", age: 40, photo: "assets/images/players/manuel-neuer.jpg", source: "legend-seed" },
  { id: "legend-thibaut-courtois", name: "Thibaut Courtois", number: 1, position: "GK", nationality: "Bélgica", age: 34, photo: "assets/images/players/thibaut-courtois.jpg", source: "legend-seed" },
  { id: "legend-sergio-ramos", name: "Sergio Ramos", number: 4, position: "ZAG", nationality: "Espanha", age: 40, photo: "assets/images/players/sergio-ramos.jpg", source: "legend-seed" }
];
const elements = {
  statTotal: document.getElementById("stat-total"),
  statAvailable: document.getElementById("stat-available"),
  statStarting: document.getElementById("stat-starting"),
  statFormation: document.getElementById("stat-formation"),
  pitchCounter: document.getElementById("pitch-counter"),
  pitchRows: document.getElementById("pitch-rows"),
  formationSelect: document.getElementById("formation-select"),
  lineupBadge: document.getElementById("lineup-badge"),
  lineupList: document.getElementById("lineup-list"),
  lineupEmpty: document.getElementById("lineup-empty"),
  clearLineup: document.getElementById("clear-lineup"),
  playerGrid: document.getElementById("player-grid"),
  squadEmpty: document.getElementById("squad-empty"),
  squadNoResults: document.getElementById("squad-no-results"),
  squadTotal: document.getElementById("squad-total"),
  search: document.getElementById("player-search"),
  positionFilter: document.getElementById("position-filter"),
  playerModal: document.getElementById("player-modal"),
  playerDetailsModal: document.getElementById("player-details-modal"),
  playerDetailsContent: document.getElementById("player-details-content"),
  replacementModal: document.getElementById("replacement-modal"),
  replacementList: document.getElementById("replacement-list"),
  playerForm: document.getElementById("player-form"),
  formError: document.getElementById("form-error"),
  toastRegion: document.getElementById("toast-region"),
  sidebar: document.getElementById("sidebar"),
  menuToggle: document.getElementById("menu-toggle")
};

function isPlayer(player) {
  return player && typeof player.id === "string" && typeof player.name === "string"
    && Number.isInteger(player.number) && player.number >= 1 && player.number <= 99
    && VALID_POSITIONS.has(player.position) && typeof player.nationality === "string"
    && Number.isInteger(player.age) && player.age >= 14 && player.age <= 120
    && typeof player.photo === "string";
}

function normalizePlayerName(name) {
  return name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function mergeDefaultPlayers(players) {
  const knownIds = new Set(players.map((player) => player.id));
  const knownNames = new Set(players.map((player) => normalizePlayerName(player.name)));
  const missingDefaults = DEFAULT_PLAYERS
    .filter((player) => !knownIds.has(player.id) && !knownNames.has(normalizePlayerName(player.name)))
    .map((player) => ({ ...player }));
  return [...players, ...missingDefaults];
}

function createInitialState() {
  return { players: DEFAULT_PLAYERS.map((player) => ({ ...player })), lineup: [], formation: "4-3-3", seedVersion: 1 };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved);
    if (!parsed || !Array.isArray(parsed.players) || !Array.isArray(parsed.lineup)) {
      throw new Error("Os dados salvos estão em um formato inválido.");
    }

    const savedPlayers = parsed.players.filter(isPlayer);
    const seedVersion = parsed.seedVersion === 1 ? 1 : 0;
    const players = seedVersion ? savedPlayers : mergeDefaultPlayers(savedPlayers);
    const playerIds = new Set(players.map((player) => player.id));
    const lineup = [...new Set(parsed.lineup.filter((id) => typeof id === "string" && playerIds.has(id)))].slice(0, 11);
    const formation = Object.hasOwn(FORMATIONS, parsed.formation) ? parsed.formation : "4-3-3";
    if (savedPlayers.length !== parsed.players.length || lineup.length !== parsed.lineup.length || formation !== parsed.formation) {
      showToast("Alguns dados salvos eram inválidos e foram ignorados.", "error");
    }
    return { players, lineup, formation, seedVersion: 1 };
  } catch (error) {
    showToast(`Não foi possível carregar os dados salvos: ${error.message}`, "error");
    return createInitialState();
  }
}

let state = loadState();
let editingPlayerId = null;
let pendingReplacementId = null;
let pendingOutgoingId = null;
let toastSequence = 0;
function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    showToast(`Não foi possível salvar neste dispositivo: ${error.message}`, "error");
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function safePhotoUrl(value) {
  if (!value) return "";
  const localPhotoPattern = /^assets\/images\/players\/[a-z0-9][a-z0-9-]*\.(?:jpg|jpeg|png|webp)$/i;
  if (localPhotoPattern.test(value)) return value;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Informe uma URL HTTP/HTTPS válida ou uma imagem em assets/images/players/.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("A foto precisa usar um endereço HTTP ou HTTPS.");
  }
  return url.href;
}

function getPlayer(id) {
  return state.players.find((player) => player.id === id);
}

function getInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

function getNationalityFlag(nationality) {
  return Object.hasOwn(NATIONALITY_FLAGS, nationality) ? NATIONALITY_FLAGS[nationality] : "🌍";
}

function showToast(message, type) {
  if (!elements.toastRegion) return;
  toastSequence += 1;
  const toast = document.createElement("div");
  toast.className = `toast${type === "error" ? " is-error" : ""}`;
  toast.dataset.toastId = String(toastSequence);
  const icon = document.createElement("i");
  icon.setAttribute("data-lucide", type === "error" ? "circle-alert" : "circle-check");
  const text = document.createElement("span");
  text.textContent = message;
  toast.append(icon, text);
  elements.toastRegion.append(toast);
  renderIcons();
  window.setTimeout(() => {
    toast.classList.add("is-leaving");
    window.setTimeout(() => toast.remove(), 220);
  }, 3400);
}

function renderIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function renderStats() {
  const starting = state.lineup.length;
  elements.statTotal.textContent = String(state.players.length);
  elements.statAvailable.textContent = String(state.players.length - starting);
  elements.statStarting.innerHTML = `${starting}<span class="stat-total"> / 11</span>`;
  elements.statFormation.textContent = state.formation;
  elements.formationSelect.value = state.formation;
  elements.pitchCounter.innerHTML = `${starting} <b>/ 11 JOGADORES</b>`;
  elements.lineupBadge.textContent = `${starting}/11`;
  elements.squadTotal.textContent = String(state.players.length);
  document.getElementById("nav-squad-count").textContent = String(state.players.length);
  document.getElementById("nav-lineup-count").textContent = String(starting);
}

function renderPitch() {
  const slots = [];
  for (const rowLength of FORMATIONS[state.formation]) {
    const row = [];
    for (let index = 0; index < rowLength; index += 1) {
      const playerId = state.lineup[slots.length];
      const player = playerId ? getPlayer(playerId) : null;
      if (player) {
        row.push(`<button class="pitch-player" type="button" data-action="pitch-player" data-id="${escapeHtml(player.id)}" aria-label="Substituir ${escapeHtml(player.name)}, camisa ${player.number}">
          <span class="player-token">${player.number}</span><span class="pitch-player-name">${escapeHtml(player.name.split(/\s+/)[0])}</span>
        </button>`);
      } else {
        row.push(`<button class="pitch-player pitch-empty-slot" type="button" data-action="empty-slot" aria-label="Vaga disponível na escalação"><span class="pitch-placeholder"><i data-lucide="plus"></i></span></button>`);
      }
      slots.push(null);
    }
    elements.pitchRows.insertAdjacentHTML("beforeend", `<div class="pitch-row${row.every((item) => item.includes("pitch-empty-slot")) ? " is-empty" : ""}">${row.join("")}</div>`);
  }
  renderIcons();
}

function renderLineup() {
  const players = state.lineup.map(getPlayer).filter(Boolean);
  elements.lineupList.innerHTML = players.map((player) => `
    <div class="lineup-row">
      <span class="mini-number">${player.number}</span>
      <span class="lineup-person"><strong>${escapeHtml(player.name)}</strong><span>${player.position} · ${POSITION_NAMES[player.position]}</span></span>
      <button class="lineup-remove" type="button" data-action="remove-lineup" data-id="${escapeHtml(player.id)}" aria-label="Remover ${escapeHtml(player.name)} da escalação"><i data-lucide="x"></i></button>
    </div>`).join("");
  elements.lineupEmpty.hidden = players.length > 0;
  elements.clearLineup.hidden = players.length === 0;
  renderIcons();
}

function renderSquad() {
  const query = normalizePlayerName(elements.search.value);
  const position = elements.positionFilter.value;
  const visiblePlayers = [...state.players]
    .sort((a, b) => a.number - b.number || a.name.localeCompare(b.name, "pt-BR"))
    .filter((player) => {
      const matchesQuery = normalizePlayerName(`${player.name} ${player.position} ${POSITION_NAMES[player.position]} ${player.nationality}`).includes(query);
      return matchesQuery && (!position || player.position === position);
    });
  elements.squadEmpty.hidden = state.players.length > 0;
  elements.squadNoResults.hidden = state.players.length === 0 || visiblePlayers.length > 0;

  if (state.players.length === 0) {
    elements.playerGrid.innerHTML = "";
    renderIcons();
    return;
  }
  if (visiblePlayers.length === 0) {
    elements.playerGrid.innerHTML = "";
    renderIcons();
    return;
  }

  elements.playerGrid.innerHTML = visiblePlayers.map((player) => {
    const isStarting = state.lineup.includes(player.id);
    const photo = player.photo ? `<img src="${escapeHtml(player.photo)}" alt="Foto de ${escapeHtml(player.name)}" loading="lazy">` : "";
    const lineupAction = isStarting
      ? `<button class="card-action-button is-starting" type="button" data-action="remove-lineup" data-id="${escapeHtml(player.id)}"><i data-lucide="circle-check"></i> Em campo</button>`
      : `<button class="card-action-button" type="button" data-action="add-lineup" data-id="${escapeHtml(player.id)}"><i data-lucide="${state.lineup.length === 11 ? "replace" : "plus"}"></i> ${state.lineup.length === 11 ? "Substituir" : "Escalar"}</button>`;
    return `<article class="player-card${isStarting ? " is-starting" : ""}">
      <button class="player-card-main" type="button" data-action="player-details" data-id="${escapeHtml(player.id)}" aria-label="Ver detalhes de ${escapeHtml(player.name)}">
        <span class="player-card-photo"><span class="player-photo-fallback">${escapeHtml(getInitials(player.name))}</span>${photo}<span class="player-card-number">${player.number}</span><span class="player-card-position">${player.position}</span><span class="player-card-status${isStarting ? " is-starting" : ""}">${isStarting ? "TITULAR" : "ELENCO"}</span></span>
        <span class="player-card-info"><span class="player-nationality"><span class="player-flag" aria-hidden="true">${getNationalityFlag(player.nationality)}</span>${escapeHtml(player.nationality)}</span><strong class="player-card-name">${escapeHtml(player.name)}</strong><span class="player-card-meta"><span>CAMISA <b>#${player.number}</b></span><span>${player.age} ANOS${player.deceased ? " †" : ""}</span></span></span>
      </button>
      <div class="player-card-actions">${lineupAction}<button class="player-icon-action" type="button" data-action="edit-player" data-id="${escapeHtml(player.id)}" aria-label="Editar ${escapeHtml(player.name)}" title="Editar"><i data-lucide="pencil"></i></button><button class="player-icon-action is-delete" type="button" data-action="delete-player" data-id="${escapeHtml(player.id)}" aria-label="Excluir ${escapeHtml(player.name)}" title="Excluir"><i data-lucide="trash-2"></i></button></div>
    </article>`;
  }).join("");

  elements.playerGrid.querySelectorAll(".player-card-photo img").forEach((image) => {
    image.addEventListener("error", () => image.remove(), { once: true });
  });
  renderIcons();
}

function openPlayerDetails(playerId) {
  const player = getPlayer(playerId);
  if (!player) return;
  const photo = player.photo ? `<img src="${escapeHtml(player.photo)}" alt="Foto de ${escapeHtml(player.name)}">` : "";
  elements.playerDetailsContent.innerHTML = `
    <div class="player-details-hero">
      <div class="details-photo"><span class="player-photo-fallback">${escapeHtml(getInitials(player.name))}</span>${photo}</div>
      <div class="details-identity"><span class="player-nationality"><span class="player-flag" aria-hidden="true">${getNationalityFlag(player.nationality)}</span>${escapeHtml(player.nationality)}</span><h3>${escapeHtml(player.name)}</h3><span class="position-tag">${player.position} · ${POSITION_NAMES[player.position]}</span></div>
    </div>
    <div class="player-details-stats">
      <div><span>NÚMERO</span><strong>#${player.number}</strong></div>
      <div><span>IDADE</span><strong>${player.age} anos${player.deceased ? " †" : ""}</strong></div>
      <div><span>STATUS</span><strong>${state.lineup.includes(player.id) ? "Titular" : "Disponível"}</strong></div>
    </div>
    ${player.deceased ? '<p class="deceased-note">† Idade registrada ao falecimento.</p>' : ""}`;
  elements.playerDetailsContent.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => image.remove(), { once: true });
  });
  document.getElementById("edit-details-player").dataset.id = player.id;
  elements.playerDetailsModal.hidden = false;
  document.body.style.overflow = "hidden";
  renderIcons();
}

function closePlayerDetails() {
  elements.playerDetailsModal.hidden = true;
  document.body.style.overflow = "";
}

function render() {
  renderStats();
  elements.pitchRows.innerHTML = "";
  renderPitch();
  renderLineup();
  renderSquad();
}

function openPlayerModal(playerId) {
  editingPlayerId = playerId || null;
  elements.playerForm.reset();
  elements.formError.textContent = "";
  const player = playerId ? getPlayer(playerId) : null;
  document.getElementById("modal-title").textContent = player ? "Editar jogador" : "Novo jogador";
  document.getElementById("submit-label").textContent = player ? "Salvar alterações" : "Cadastrar jogador";
  if (player) {
    document.getElementById("player-name").value = player.name;
    document.getElementById("player-number").value = String(player.number);
    document.getElementById("player-position").value = player.position;
    document.getElementById("player-nationality").value = player.nationality;
    document.getElementById("player-age").value = String(player.age);
    document.getElementById("player-photo").value = player.photo;
  }
  elements.playerModal.hidden = false;
  document.body.style.overflow = "hidden";
  window.setTimeout(() => document.getElementById("player-name").focus(), 0);
}

function closePlayerModal() {
  elements.playerModal.hidden = true;
  document.body.style.overflow = "";
  editingPlayerId = null;
}

function openReplacementModal(playerId, outgoingPlayerId) {
  pendingReplacementId = playerId || null;
  pendingOutgoingId = outgoingPlayerId || null;
  const choosingOutgoing = Boolean(pendingReplacementId);
  const choices = choosingOutgoing
    ? state.lineup.map(getPlayer).filter(Boolean)
    : state.players.filter((player) => !state.lineup.includes(player.id));
  document.getElementById("replacement-title").textContent = choosingOutgoing ? "Quem sai de campo?" : "Quem entra em campo?";
  document.querySelector("#replacement-modal .modal-description").textContent = choosingOutgoing
    ? "Escolha um titular para dar lugar ao novo jogador."
    : "Escolha um jogador disponível para substituir este titular.";
  elements.replacementList.innerHTML = choices.map((player) => `
    <button class="replacement-choice" type="button" data-action="replace-player" data-outgoing-id="${choosingOutgoing ? escapeHtml(player.id) : ""}" data-incoming-id="${choosingOutgoing ? escapeHtml(pendingReplacementId) : escapeHtml(player.id)}">
      <span class="mini-number">${player.number}</span><span><strong>${escapeHtml(player.name)}</strong><small>${player.position} · ${POSITION_NAMES[player.position]}</small></span>
    </button>`).join("");
  if (choices.length === 0) {
    elements.replacementList.innerHTML = `<p class="modal-description">Não há jogadores disponíveis para fazer esta substituição.</p>`;
  }
  elements.replacementModal.hidden = false;
  document.body.style.overflow = "hidden";
  renderIcons();
}

function closeReplacementModal() {
  elements.replacementModal.hidden = true;
  pendingReplacementId = null;
  pendingOutgoingId = null;
  if (elements.playerModal.hidden) document.body.style.overflow = "";
}

function changeLineup(playerId) {
  if (state.lineup.includes(playerId)) return;
  if (state.lineup.length >= 11) {
    openReplacementModal(playerId);
    return;
  }
  state.lineup.push(playerId);
  persistState();
  render();
  showToast(`${getPlayer(playerId).name} foi escalado.`);
}

function replacePlayer(outgoingId, incomingId) {
  const index = state.lineup.indexOf(outgoingId);
  const incoming = getPlayer(incomingId);
  if (index < 0 || !incoming) {
    closeReplacementModal();
    showToast("Não foi possível concluir a substituição.", "error");
    return;
  }
  const outgoing = getPlayer(outgoingId);
  state.lineup[index] = incoming.id;
  persistState();
  closeReplacementModal();
  render();
  showToast(`${incoming.name} entrou no lugar de ${outgoing.name}.`);
}

function removeFromLineup(playerId) {
  const player = getPlayer(playerId);
  state.lineup = state.lineup.filter((id) => id !== playerId);
  persistState();
  render();
  if (player) showToast(`${player.name} saiu da escalação.`);
}

function deletePlayer(playerId) {
  const player = getPlayer(playerId);
  if (!player || !window.confirm(`Excluir ${player.name} do elenco?${state.lineup.includes(playerId) ? " Ele também será removido da escalação." : ""}`)) return;
  state.players = state.players.filter((item) => item.id !== playerId);
  state.lineup = state.lineup.filter((id) => id !== playerId);
  persistState();
  render();
  showToast(`${player.name} foi excluído do elenco.`);
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
  return `player-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

elements.playerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  elements.formError.textContent = "";
  if (!elements.playerForm.reportValidity()) return;

  const name = document.getElementById("player-name").value.trim();
  const number = Number(document.getElementById("player-number").value);
  const position = document.getElementById("player-position").value;
  const nationality = document.getElementById("player-nationality").value.trim();
  const age = Number(document.getElementById("player-age").value);
  const existingPlayer = editingPlayerId ? getPlayer(editingPlayerId) : null;
  let photo;

  try {
    photo = safePhotoUrl(document.getElementById("player-photo").value.trim());
  } catch (error) {
    elements.formError.textContent = error.message;
    document.getElementById("player-photo").focus();
    return;
  }

  const duplicate = state.players.find((player) => player.number === number && player.id !== editingPlayerId
    && !(existingPlayer?.source === "legend-seed" && player.source === "legend-seed"));
  if (duplicate) {
    elements.formError.textContent = `O número ${number} já pertence a ${duplicate.name}.`;
    document.getElementById("player-number").focus();
    return;
  }
  if (!VALID_POSITIONS.has(position) || number < 1 || number > 99 || age < 14 || age > 120 || !name || !nationality) {
    elements.formError.textContent = "Confira os campos obrigatórios e os valores informados.";
    return;
  }

  const player = {
    id: editingPlayerId || makeId(), name, number, position, nationality, age, photo,
    ...(existingPlayer?.source ? { source: existingPlayer.source } : {}),
    ...(existingPlayer?.deceased ? { deceased: true } : {})
  };
  if (existingPlayer) {
    state.players = state.players.map((item) => item.id === existingPlayer.id ? player : item);
  } else {
    state.players.push(player);
  }
  persistState();
  closePlayerModal();
  render();
  showToast(existingPlayer ? `${name} foi atualizado.` : `${name} foi adicionado ao elenco.`);
});

document.getElementById("add-player-top").addEventListener("click", () => openPlayerModal());
document.getElementById("add-player-list").addEventListener("click", () => openPlayerModal());
document.getElementById("add-player-empty").addEventListener("click", () => openPlayerModal());
document.querySelectorAll("[data-close-player-modal]").forEach((button) => button.addEventListener("click", closePlayerModal));
document.querySelectorAll("[data-close-player-details]").forEach((button) => button.addEventListener("click", closePlayerDetails));
document.querySelectorAll("[data-close-replacement]").forEach((button) => button.addEventListener("click", closeReplacementModal));
elements.playerModal.addEventListener("click", (event) => {
  if (event.target === elements.playerModal) closePlayerModal();
});
elements.replacementModal.addEventListener("click", (event) => {
  if (event.target === elements.replacementModal) closeReplacementModal();
});
elements.playerDetailsModal.addEventListener("click", (event) => {
  if (event.target === elements.playerDetailsModal) closePlayerDetails();
});
document.getElementById("edit-details-player").addEventListener("click", (event) => {
  const playerId = event.currentTarget.dataset.id;
  closePlayerDetails();
  openPlayerModal(playerId);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!elements.replacementModal.hidden) closeReplacementModal();
    else if (!elements.playerDetailsModal.hidden) closePlayerDetails();
    else if (!elements.playerModal.hidden) closePlayerModal();
    elements.sidebar.classList.remove("is-open");
    elements.menuToggle.setAttribute("aria-expanded", "false");
  }
});

elements.formationSelect.addEventListener("change", () => {
  state.formation = elements.formationSelect.value;
  persistState();
  render();
  showToast(`Formação alterada para ${state.formation}.`);
});
elements.clearLineup.addEventListener("click", () => {
  if (state.lineup.length === 0) return;
  state.lineup = [];
  persistState();
  render();
  showToast("A escalação foi limpa.");
});
elements.search.addEventListener("input", renderSquad);
elements.positionFilter.addEventListener("change", renderSquad);

elements.playerGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "player-details") openPlayerDetails(id);
  if (action === "add-lineup") changeLineup(id);
  if (action === "remove-lineup") removeFromLineup(id);
  if (action === "edit-player") openPlayerModal(id);
  if (action === "delete-player") deletePlayer(id);
});
elements.pitchRows.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (button.dataset.action === "pitch-player") {
    openReplacementModal(null, button.dataset.id);
  } else if (button.dataset.action === "empty-slot") {
    document.getElementById("squad").scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("Escolha um jogador disponível no elenco para esta vaga.");
  }
});
elements.lineupList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="remove-lineup"]');
  if (button) removeFromLineup(button.dataset.id);
});
elements.replacementList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="replace-player"]');
  if (button) {
    const outgoingId = pendingOutgoingId || button.dataset.outgoingId;
    replacePlayer(outgoingId, button.dataset.incomingId);
  }
});

elements.menuToggle.addEventListener("click", () => {
  const isOpen = elements.sidebar.classList.toggle("is-open");
  elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".main-nav .nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    elements.sidebar.classList.remove("is-open");
    elements.menuToggle.setAttribute("aria-expanded", "false");
  });
});

render();
renderIcons();
