/**
 * PROJECT: Mini Kanban - Edition
 * FEATURE: Advanced UX & Task Management
 * AUTHOR: byteclass Instructional Team
 */

// 1. CONFIGURAÇÕES GLOBAIS DE INTERFACE
const UI_CONFIG = {
  animationDuration: 300,
  confirmDelete: true,
  storageKey: "@devflow:tasks",
};

// 2. ENTRADA DE DADOS (UX MODERNA)
window.showInput = function (element) {
  const column = element.closest(".column");
  if (!column || column.querySelector(".task-input")) return;

  const input = document.createElement("input");
  input.type = "text";
  input.className = "task-input";
  input.placeholder = "O que precisa ser feito?";
  input.setAttribute(
    "aria-label",
    `Nova tarefa em ${nomeDaColuna(column.querySelector(".task-list"))}`,
  );

  // Insere o input antes do botão "Adicionar"
  column.insertBefore(input, element);
  input.focus();

  // Enter cria, Esc desiste; nos dois, o foco volta para o botão
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== "Escape") return;
    e.preventDefault(); // senão, o mesmo Enter apertaria o botão que recebe o foco
    const taskText = input.value.trim();
    if (e.key === "Enter" && taskText !== "") addCard(column, taskText);
    input.value = "";
    element.focus(); // ao perder o foco vazio, o campo sai da tela
  });

  // Remove se o usuário clicar fora sem digitar
  input.addEventListener("blur", () => {
    if (input.value.trim() === "") input.remove();
  });
};

// 3. CORE: CRIAÇÃO DE CARDS
function addCard(targetColumn, text) {
  const targetList = targetColumn.querySelector(".task-list");
  if (!targetList) return;

  const id = `task-${Date.now()}`;
  const card = document.createElement("li");
  card.id = id;
  card.className = "task-card";
  card.draggable = true;

  // Estado inicial para animação de entrada (UX)
  card.style.opacity = "0";
  card.style.transform = "translateY(10px)";

  card.innerHTML = `
        <p></p>
        <div class="task-actions">
            <button type="button" class="move-btn" data-passo="-1"><span aria-hidden="true">←</span></button>
            <button type="button" class="move-btn" data-passo="1"><span aria-hidden="true">→</span></button>
            <button type="button" class="remove-btn" onclick="removeCard('${id}')">
                <i class="fas fa-trash-alt" aria-hidden="true"></i>
            </button>
        </div>
    `;
  card.querySelector("p").textContent = text; // como texto, e não como HTML
  card.querySelector(".remove-btn").setAttribute("aria-label", `Arquivar ${text}`);
  card.querySelectorAll(".move-btn").forEach((btn) => {
    btn.addEventListener("click", () => moveCard(card, Number(btn.dataset.passo)));
  });

  // Eventos de Drag registrados via código
  card.addEventListener("dragstart", window.handleDragStart);
  card.addEventListener("dragend", window.handleDragEnd);

  targetList.appendChild(card);
  updateMoveButtons(card);
  avisar(`${text}: criada em ${nomeDaColuna(targetList)}`);

  // Trigger da animação de entrada
  requestAnimationFrame(() => {
    card.style.transition = `all ${UI_CONFIG.animationDuration}ms ease`;
    card.style.opacity = "1";
    card.style.transform = "translateY(0)";
  });

  updateCounters();
}

// Alternativa ao arrastar: os botões levam o card para a coluna ao lado
const COLUNAS = ["todo", "doing", "done"];

function nomeDaColuna(list) {
  return list.closest(".column").querySelector("h3").textContent.trim();
}

function avisar(texto) {
  document.getElementById("aviso").textContent = texto;
}

function vizinha(card, passo) {
  const atual = COLUNAS.indexOf(card.closest(".task-list").id);
  return document.getElementById(COLUNAS[atual + passo]);
}

// Diz para onde cada botão leva, e esconde o que não tem para onde levar
function updateMoveButtons(card) {
  const text = card.querySelector("p").textContent;
  card.querySelectorAll(".move-btn").forEach((btn) => {
    const destino = vizinha(card, Number(btn.dataset.passo));
    btn.hidden = !destino;
    if (destino) {
      btn.setAttribute("aria-label", `Mover ${text} para ${nomeDaColuna(destino)}`);
    }
  });
}

function placeCard(card, targetList) {
  targetList.appendChild(card);
  updateCounters();
  updateMoveButtons(card);
  avisar(
    `${card.querySelector("p").textContent}: agora em ${nomeDaColuna(targetList)}`,
  );

  // Feedback visual de sucesso
  card.style.animation = "dropPulse 0.4s ease";
}

function moveCard(card, passo) {
  const destino = vizinha(card, passo);
  if (!destino) return;
  placeCard(card, destino);

  // O foco segue o card; no fim do quadro, passa para o botão de volta
  const mesmo = card.querySelector(`.move-btn[data-passo="${passo}"]`);
  const volta = card.querySelector(`.move-btn[data-passo="${-passo}"]`);
  (mesmo.hidden ? volta : mesmo).focus();
}

// 4. CRUD: REMOÇÃO
window.removeCard = function (id) {
  const card = document.getElementById(id);
  if (!card) return;

  const shouldDelete = UI_CONFIG.confirmDelete
    ? confirm("Deseja arquivar esta tarefa?")
    : true;

  if (shouldDelete) {
    card.style.opacity = "0";
    card.style.transform = "scale(0.8)";

    setTimeout(() => {
      const column = card.closest(".column");
      avisar(`${card.querySelector("p").textContent}: arquivada`);
      card.remove();
      updateCounters();
      column.querySelector(".add-action").focus();
    }, UI_CONFIG.animationDuration);
  }
};

// 5. DRAG & DROP ENGINE (UX SENIOR)
window.handleDragStart = function (event) {
  event.dataTransfer.setData("textId", event.target.id);
  event.target.classList.add("dragging");
};

window.handleDragEnd = function (event) {
  event.target.classList.remove("dragging");
};

window.allowDrop = function (event) {
  event.preventDefault();
  const list = event.target.closest(".task-list");
  if (list) list.classList.add("drag-over");
};

window.drop = function (event) {
  event.preventDefault();

  // Limpa efeitos visuais
  document
    .querySelectorAll(".task-list")
    .forEach((l) => l.classList.remove("drag-over"));

  const cardId = event.dataTransfer.getData("textId");
  const card = document.getElementById(cardId);

  // Encontra a lista alvo correta (evita aninhamento de cards)
  const targetList = event.target.closest(".task-list");

  if (card && targetList) {
    placeCard(card, targetList);
  }
};

// 6. HELPER: CONTADORES DINÂMICOS
function updateCounters() {
  const columns = {
    todo: "count-todo",
    doing: "count-doing",
    done: "count-done",
  };

  Object.entries(columns).forEach(([listId, spanId]) => {
    const list = document.getElementById(listId);
    const counter = document.getElementById(spanId);
    if (list && counter) {
      counter.innerText = list.children.length;
    }
  });
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  console.log("DevFlow Engine Iniciada 🚀");
  updateCounters();
});
