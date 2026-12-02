"use strict";

const STORAGE_KEY = "vagas-emprego";

// As vagas são carregadas do navegador para continuar disponíveis após atualizar a página.
let vagas = carregarVagas();

const listaVagas = document.querySelector("#job-list");
const buscaVagas = document.querySelector("#search-input");
const quantidadeResultados = document.querySelector("#results-count");
const estadoVazio = document.querySelector("#empty-state");
const dialogo = document.querySelector("#app-dialog");
const conteudoDialogo = document.querySelector("#dialog-content");
const regiaoAvisos = document.querySelector("#toast-region");

// Recupera os dados salvos e avisa caso o armazenamento não esteja disponível.
function carregarVagas() {
  try {
    const dadosSalvos = localStorage.getItem(STORAGE_KEY);
    if (!dadosSalvos) return [];

    const dados = JSON.parse(dadosSalvos);
    if (!Array.isArray(dados)) throw new Error("Os dados salvos não são uma lista.");

    return dados.filter((vaga) =>
      vaga &&
      typeof vaga.nome === "string" &&
      typeof vaga.descricao === "string" &&
      typeof vaga.dataLimite === "string" &&
      Array.isArray(vaga.candidatos)
    );
  } catch (erro) {
    console.error("Não foi possível carregar as vagas:", erro);
    window.setTimeout(() => mostrarAviso("Não foi possível carregar os dados salvos.", true), 0);
    return [];
  }
}

// Salva uma cópia da lista atual no localStorage.
function salvarVagas(novasVagas) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(novasVagas));
    vagas = novasVagas;
    return true;
  } catch (erro) {
    console.error("Não foi possível salvar as vagas:", erro);
    mostrarAviso("Não foi possível salvar. Verifique o espaço disponível no navegador.", true);
    return false;
  }
}

// Protege o conteúdo digitado pelo usuário antes de exibi-lo no HTML.
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caractere]);
}

function formatarData(data) {
  const partes = data.split("-").map(Number);
  const dataLocal = new Date(partes[0], partes[1] - 1, partes[2]);
  return new Intl.DateTimeFormat("pt-BR").format(dataLocal);
}

function obterDataAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Mostra as vagas e aplica o texto de busca, se houver.
function renderizarVagas() {
  const termo = buscaVagas.value.trim().toLocaleLowerCase("pt-BR");
  const vagasFiltradas = vagas
    .map((vaga, indice) => ({ vaga, indice }))
    .filter(({ vaga }) =>
      `${vaga.nome} ${vaga.descricao}`.toLocaleLowerCase("pt-BR").includes(termo)
    );

  quantidadeResultados.textContent = `${vagasFiltradas.length} ${vagasFiltradas.length === 1 ? "oportunidade" : "oportunidades"}`;
  listaVagas.innerHTML = vagasFiltradas.map(({ vaga, indice }) => `
    <article class="job-card">
      <div class="card-top">
        <span class="company-mark" aria-hidden="true">${escaparHTML(vaga.nome.trim().charAt(0).toUpperCase())}</span>
        <span class="job-index">VAGA ${String(indice + 1).padStart(2, "0")}</span>
      </div>
      <h3>${escaparHTML(vaga.nome)}</h3>
      <p class="job-description">${escaparHTML(vaga.descricao)}</p>
      <div class="card-meta">
        <span class="meta-item"><span class="meta-icon" aria-hidden="true">◷</span> Até ${formatarData(vaga.dataLimite)}</span>
        <span class="meta-item"><span class="meta-icon" aria-hidden="true">♙</span> ${vaga.candidatos.length} ${vaga.candidatos.length === 1 ? "candidato" : "candidatos"}</span>
      </div>
      <div class="card-actions">
        <button class="button card-button" type="button" data-action="view" data-index="${indice}">Ver detalhes</button>
        <button class="button card-button enroll-button" type="button" data-action="enroll" data-index="${indice}">Inscrever-se</button>
        <button class="button card-button delete-button" type="button" data-action="delete" data-index="${indice}" aria-label="Excluir vaga ${escaparHTML(vaga.nome)}">Excluir</button>
      </div>
    </article>
  `).join("");

  const semResultados = vagasFiltradas.length === 0;
  listaVagas.hidden = semResultados;
  estadoVazio.hidden = !semResultados;
  document.querySelector("#empty-title").textContent = vagas.length === 0
    ? "Ainda não há vagas por aqui"
    : "Nenhuma vaga encontrada";
  document.querySelector("#empty-description").textContent = vagas.length === 0
    ? "Publique a primeira oportunidade e encontre novos talentos."
    : "Tente buscar por outro cargo ou descrição.";
  document.querySelector("#empty-create-button").hidden = vagas.length > 0;
}

function mostrarAviso(mensagem, erro = false) {
  const aviso = document.createElement("div");
  aviso.className = `toast${erro ? " error" : ""}`;
  aviso.textContent = mensagem;
  regiaoAvisos.append(aviso);
  window.setTimeout(() => aviso.remove(), 3500);
}

function abrirDialogo(conteudo) {
  conteudoDialogo.innerHTML = conteudo;
  dialogo.showModal();
  conteudoDialogo.querySelector(".dialog-close").focus();
}

function fecharDialogo() {
  dialogo.close();
}

function cabecalhoDialogo(rotulo, titulo) {
  return `
    <div class="dialog-header">
      <div>
        <div class="dialog-eyebrow">${rotulo}</div>
        <h2 id="dialog-title">${titulo}</h2>
      </div>
      <button class="dialog-close" type="button" aria-label="Fechar">&times;</button>
    </div>
  `;
}

// Abre o formulário e pede uma confirmação com os dados antes de publicar a vaga.
function abrirFormularioVaga() {
  abrirDialogo(`
    ${cabecalhoDialogo("NOVA OPORTUNIDADE", "Publicar uma vaga")}
    <form id="job-form">
      <label class="form-field">Nome da vaga
        <input name="nome" type="text" maxlength="80" placeholder="Ex.: Desenvolvedor(a) JavaScript" required>
      </label>
      <label class="form-field">Descrição
        <textarea name="descricao" maxlength="1000" placeholder="Conte um pouco sobre a oportunidade..." required></textarea>
      </label>
      <label class="form-field">Data limite para inscrição
        <input name="dataLimite" type="date" min="${obterDataAtual()}" required>
      </label>
      <div class="dialog-actions">
        <button class="button button-quiet" type="button" data-action="close">Cancelar</button>
        <button class="button button-primary" type="submit">Revisar vaga</button>
      </div>
    </form>
  `);
  document.querySelector("#job-form").addEventListener("submit", revisarNovaVaga);
}

function revisarNovaVaga(evento) {
  evento.preventDefault();
  const dados = new FormData(evento.currentTarget);
  const vaga = {
    nome: dados.get("nome").trim(),
    descricao: dados.get("descricao").trim(),
    dataLimite: dados.get("dataLimite")
  };

  if (!vaga.nome || !vaga.descricao || !vaga.dataLimite) {
    mostrarAviso("Preencha todos os campos obrigatórios.", true);
    return;
  }
  if (vaga.dataLimite < obterDataAtual()) {
    mostrarAviso("A data limite não pode estar no passado.", true);
    return;
  }

  abrirDialogo(`
    ${cabecalhoDialogo("CONFIRME OS DADOS", "Tudo certo para publicar?")}
    ${painelDetalhes(vaga)}
    <p class="confirm-copy" style="margin-top: 15px">Confira as informações antes de cadastrar esta oportunidade.</p>
    <div class="dialog-actions">
      <button class="button button-quiet" type="button" data-action="edit-job" data-nome="${escaparHTML(vaga.nome)}" data-descricao="${escaparHTML(vaga.descricao)}" data-data="${escaparHTML(vaga.dataLimite)}">Voltar</button>
      <button class="button button-primary" type="button" data-action="confirm-create" data-vaga="${escaparHTML(JSON.stringify(vaga))}">Confirmar publicação</button>
    </div>
  `);
}

function painelDetalhes(vaga, indice) {
  const numero = indice === undefined ? "Nova vaga" : String(indice + 1);
  return `
    <div class="detail-panel">
      <div class="detail-row"><span>Índice</span><strong>${numero}</strong></div>
      <div class="detail-row"><span>Vaga</span><strong>${escaparHTML(vaga.nome)}</strong></div>
      <div class="detail-row"><span>Data limite</span><strong>${formatarData(vaga.dataLimite)}</strong></div>
      ${vaga.candidatos ? `<div class="detail-row"><span>Candidatos inscritos</span><strong>${vaga.candidatos.length}</strong></div>` : ""}
      <p class="detail-description">${escaparHTML(vaga.descricao)}</p>
    </div>
  `;
}

function visualizarVaga(indice) {
  const vaga = vagas[indice];
  if (!vaga) {
    mostrarAviso("Essa vaga não está mais disponível.", true);
    return;
  }
  const candidatos = vaga.candidatos.length
    ? `<ul class="candidate-list">${vaga.candidatos.map((nome) => `<li>${escaparHTML(nome)}</li>`).join("")}</ul>`
    : '<p class="no-candidates">Ainda não há candidatos inscritos.</p>';

  abrirDialogo(`
    ${cabecalhoDialogo("DETALHES DA OPORTUNIDADE", escaparHTML(vaga.nome))}
    ${painelDetalhes(vaga, indice)}
    <h3 class="candidate-heading">Candidatos inscritos (${vaga.candidatos.length})</h3>
    ${candidatos}
    <div class="dialog-actions"><button class="button button-quiet" type="button" data-action="close">Fechar</button></div>
  `);
}

// Mostra os dados da vaga e solicita confirmação antes de inscrever o candidato.
function abrirInscricao(indice) {
  const vaga = vagas[indice];
  if (!vaga) {
    mostrarAviso("Essa vaga não está mais disponível.", true);
    return;
  }

  abrirDialogo(`
    ${cabecalhoDialogo("CANDIDATURA", "Inscrever-se na vaga")}
    ${painelDetalhes(vaga, indice)}
    <form id="candidate-form" data-index="${indice}">
      <label class="form-field" style="margin-top: 18px">Nome do candidato
        <input name="candidato" type="text" maxlength="80" placeholder="Digite seu nome completo" required>
      </label>
      <div class="dialog-actions">
        <button class="button button-quiet" type="button" data-action="close">Cancelar</button>
        <button class="button button-primary" type="submit">Continuar</button>
      </div>
    </form>
  `);
  document.querySelector("#candidate-form").addEventListener("submit", confirmarInscricao);
}

function confirmarInscricao(evento) {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  const nome = new FormData(formulario).get("candidato").trim();
  const indice = Number(formulario.dataset.index);
  const vaga = vagas[indice];

  if (!nome) {
    mostrarAviso("Informe o nome do candidato.", true);
    return;
  }
  if (!vaga) {
    fecharDialogo();
    mostrarAviso("Essa vaga não está mais disponível.", true);
    return;
  }

  abrirDialogo(`
    ${cabecalhoDialogo("CONFIRME SUA CANDIDATURA", "Revisar inscrição")}
    ${painelDetalhes(vaga, indice)}
    <div class="detail-row" style="margin-top: 10px"><span>Candidato</span><strong>${escaparHTML(nome)}</strong></div>
    <p class="confirm-copy" style="margin-top: 13px">Deseja confirmar sua inscrição nesta vaga?</p>
    <div class="dialog-actions">
      <button class="button button-quiet" type="button" data-action="close">Cancelar</button>
      <button class="button button-primary" type="button" data-action="confirm-enroll" data-index="${indice}" data-nome="${escaparHTML(nome)}">Confirmar inscrição</button>
    </div>
  `);
}

function confirmarExclusao(indice) {
  const vaga = vagas[indice];
  if (!vaga) {
    mostrarAviso("Essa vaga não está mais disponível.", true);
    return;
  }

  abrirDialogo(`
    ${cabecalhoDialogo("REMOVER OPORTUNIDADE", "Excluir esta vaga?")}
    ${painelDetalhes(vaga, indice)}
    <p class="confirm-copy" style="margin-top: 14px">Esta ação removerá a vaga e seus dados de candidatos do sistema.</p>
    <div class="dialog-actions">
      <button class="button button-quiet" type="button" data-action="close">Manter vaga</button>
      <button class="button button-primary" type="button" data-action="confirm-delete" data-index="${indice}">Sim, excluir</button>
    </div>
  `);
}

document.querySelector("#create-job-button").addEventListener("click", abrirFormularioVaga);
document.querySelector("#empty-create-button").addEventListener("click", abrirFormularioVaga);
buscaVagas.addEventListener("input", renderizarVagas);

listaVagas.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-action]");
  if (!botao) return;

  const indice = Number(botao.dataset.index);
  if (botao.dataset.action === "view") visualizarVaga(indice);
  if (botao.dataset.action === "enroll") abrirInscricao(indice);
  if (botao.dataset.action === "delete") confirmarExclusao(indice);
});

conteudoDialogo.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-action]");
  if (!botao) return;

  const acao = botao.dataset.action;
  if (acao === "close") fecharDialogo();
  if (acao === "confirm-create") {
    const vaga = JSON.parse(botao.dataset.vaga);
    vaga.candidatos = [];
    if (salvarVagas([...vagas, vaga])) {
      fecharDialogo();
      buscaVagas.value = "";
      renderizarVagas();
      mostrarAviso("Vaga publicada com sucesso!");
    }
  }
  if (acao === "confirm-enroll") {
    const indice = Number(botao.dataset.index);
    const vaga = vagas[indice];
    if (!vaga) {
      fecharDialogo();
      mostrarAviso("Essa vaga não está mais disponível.", true);
      return;
    }
    const candidato = botao.dataset.nome;
    if (vaga.candidatos.some((nome) => nome.toLocaleLowerCase("pt-BR") === candidato.toLocaleLowerCase("pt-BR"))) {
      mostrarAviso("Este candidato já está inscrito nesta vaga.", true);
      return;
    }
    const vagasAtualizadas = vagas.map((item, posicao) =>
      posicao === indice ? { ...item, candidatos: [...item.candidatos, candidato] } : item
    );
    if (salvarVagas(vagasAtualizadas)) {
      fecharDialogo();
      renderizarVagas();
      mostrarAviso("Inscrição realizada com sucesso!");
    }
  }
  if (acao === "confirm-delete") {
    const indice = Number(botao.dataset.index);
    const vagasAtualizadas = vagas.filter((_, posicao) => posicao !== indice);
    if (vagasAtualizadas.length === vagas.length) {
      fecharDialogo();
      mostrarAviso("Essa vaga não está mais disponível.", true);
      return;
    }
    if (salvarVagas(vagasAtualizadas)) {
      fecharDialogo();
      renderizarVagas();
      mostrarAviso("Vaga excluída com sucesso.");
    }
  }
  if (acao === "edit-job") {
    const vaga = {
      nome: botao.dataset.nome,
      descricao: botao.dataset.descricao,
      dataLimite: botao.dataset.data
    };
    abrirFormularioVaga();
    const formulario = document.querySelector("#job-form");
    formulario.elements.nome.value = vaga.nome;
    formulario.elements.descricao.value = vaga.descricao;
    formulario.elements.dataLimite.value = vaga.dataLimite;
  }
});

conteudoDialogo.addEventListener("click", (evento) => {
  if (evento.target.classList.contains("dialog-close")) fecharDialogo();
});

dialogo.addEventListener("click", (evento) => {
  if (evento.target === dialogo) fecharDialogo();
});

// Atalho de teclado para focar rapidamente o campo de busca.
document.addEventListener("keydown", (evento) => {
  if ((evento.metaKey || evento.ctrlKey) && evento.key.toLowerCase() === "k") {
    evento.preventDefault();
    buscaVagas.focus();
  }
});

renderizarVagas();
