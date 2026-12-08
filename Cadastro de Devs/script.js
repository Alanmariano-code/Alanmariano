"use strict";

const form = document.querySelector("#developer-form");
const nameInput = document.querySelector("#developer-name");
const technologyList = document.querySelector("#technology-list");
const addTechnologyButton = document.querySelector("#add-technology");
const nameError = document.querySelector("#name-error");
const technologyError = document.querySelector("#technology-error");
const formFeedback = document.querySelector("#form-feedback");
const technologyCount = document.querySelector("#technology-count");

let technologyIndex = 0;

function updateTechnologyCount() {
  const count = technologyList.querySelectorAll(".technology-row").length;
  technologyCount.textContent = `${count} ${count === 1 ? "adicionada" : "adicionadas"}`;
}

function clearFeedback() {
  formFeedback.textContent = "";
  nameError.textContent = "";
  technologyError.textContent = "";
  nameInput.removeAttribute("aria-invalid");

  technologyList.querySelectorAll(".technology-row").forEach((row) => {
    row.classList.remove("is-invalid");
    row.querySelector(".technology-input").removeAttribute("aria-invalid");
  });
}

function createTechnologyRow() {
  technologyIndex += 1;
  const rowId = technologyIndex;
  const row = document.createElement("div");
  row.className = "technology-row";

  const technologyField = document.createElement("div");
  technologyField.className = "technology-field";
  const technologyLabel = document.createElement("label");
  technologyLabel.htmlFor = `technology-name-${rowId}`;
  technologyLabel.textContent = `Tecnologia ${rowId}`;

  const technologyInput = document.createElement("input");
  technologyInput.type = "text";
  technologyInput.id = `technology-name-${rowId}`;
  technologyInput.className = "technology-input";
  technologyInput.name = "technology";
  technologyInput.placeholder = "Ex.: JavaScript";
  technologyInput.autocomplete = "off";
  technologyInput.setAttribute("aria-label", `Nome da tecnologia ${rowId}`);

  technologyField.appendChild(technologyLabel);
  technologyField.appendChild(technologyInput);

  const experienceField = document.createElement("fieldset");
  experienceField.className = "experience-options";
  experienceField.style.border = "0";
  experienceField.style.margin = "0";
  experienceField.style.padding = "0";

  const experienceLegend = document.createElement("legend");
  experienceLegend.className = "experience-label";
  experienceLegend.textContent = "Tempo de experiência";

  const radioGroup = document.createElement("div");
  radioGroup.className = "radio-group";

  const experienceOptions = [
    { value: "0-2 anos", label: "0–2 anos" },
    { value: "3-4 anos", label: "3–4 anos" },
    { value: "5+ anos", label: "5+ anos" }
  ];

  experienceOptions.forEach((option, optionIndex) => {
    const optionLabel = document.createElement("label");
    optionLabel.className = "radio-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = `experience-${rowId}`;
    radio.value = option.value;
    radio.required = true;
    radio.id = `experience-${rowId}-${optionIndex}`;

    const optionText = document.createElement("span");
    optionText.textContent = option.label;

    optionLabel.appendChild(radio);
    optionLabel.appendChild(optionText);
    radioGroup.appendChild(optionLabel);
  });

  experienceField.appendChild(experienceLegend);
  experienceField.appendChild(radioGroup);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-button";
  removeButton.setAttribute("aria-label", `Remover tecnologia ${rowId}`);
  removeButton.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 6h11m-9.5 0 .6 10h7.8L15 6m-7-2h4l.7 2H7.3L8 4Zm.8 5v4m2.4-4v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  removeButton.addEventListener("click", () => {
    row.remove();
    updateTechnologyCount();
    if (technologyList.querySelectorAll(".technology-row").length > 0) {
      technologyError.textContent = "";
    }
  });

  technologyInput.addEventListener("input", () => {
    technologyInput.removeAttribute("aria-invalid");
    row.classList.remove("is-invalid");
    technologyError.textContent = "";
  });

  radioGroup.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      row.classList.remove("is-invalid");
      technologyError.textContent = "";
    });
  });

  row.appendChild(technologyField);
  row.appendChild(experienceField);
  row.appendChild(removeButton);
  technologyList.appendChild(row);
  updateTechnologyCount();
  technologyInput.focus();
}

addTechnologyButton.addEventListener("click", () => {
  clearFeedback();
  createTechnologyRow();
});

nameInput.addEventListener("input", () => {
  nameInput.removeAttribute("aria-invalid");
  nameError.textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFeedback();

  const developerName = nameInput.value.trim();
  const rows = Array.from(technologyList.querySelectorAll(".technology-row"));
  let hasErrors = false;

  if (!developerName) {
    nameInput.setAttribute("aria-invalid", "true");
    nameError.textContent = "Informe o nome completo do desenvolvedor.";
    hasErrors = true;
  }

  if (rows.length === 0) {
    technologyError.textContent = "Adicione pelo menos uma tecnologia para continuar.";
    hasErrors = true;
  }

  const technologies = rows.map((row) => {
    const technologyInput = row.querySelector(".technology-input");
    const selectedExperience = row.querySelector('input[type="radio"]:checked');
    const technologyName = technologyInput.value.trim();

    if (!technologyName || !selectedExperience) {
      row.classList.add("is-invalid");
      if (!technologyName) {
        technologyInput.setAttribute("aria-invalid", "true");
      }
      hasErrors = true;
    }

    return {
      nome: technologyName,
      experiencia: selectedExperience ? selectedExperience.value : ""
    };
  });

  if (hasErrors) {
    if (technologyList.querySelector(".technology-row.is-invalid")) {
      technologyError.textContent = "Preencha o nome e selecione a experiência de cada tecnologia.";
    }
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return;
  }

  const developer = {
    nome: developerName,
    tecnologias: technologies
  };

  console.log(developer);
  form.reset();
  technologyList.replaceChildren();
  updateTechnologyCount();
  nameInput.removeAttribute("aria-invalid");
  formFeedback.textContent = "Desenvolvedor cadastrado com sucesso! Os dados foram registrados no console.";
});
