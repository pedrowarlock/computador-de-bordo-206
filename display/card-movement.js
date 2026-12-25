const orderCookieName = "psa206-card-order";
const orderCookieMaxAge = 60 * 60 * 24 * 365;
const dragThreshold = 6;
const moveStatus = document.querySelector("#card-move-status");
const cardGroups = Array.from(document.querySelectorAll("[data-card-group]"));
let activeDrag;

if (!moveStatus || cardGroups.length === 0) {
  throw new Error("A estrutura de movimentação dos cartões está incompleta.");
}

function getColumns(group) {
  const columns = Array.from(group.querySelectorAll(":scope > [data-card-column]"));
  const columnIds = columns.map((column) => column.dataset.cardColumn);
  if (
    columns.length !== 2
    || columnIds.some((id) => !id)
    || new Set(columnIds).size !== columnIds.length
  ) {
    throw new Error(`Colunas inválidas no grupo ${group.dataset.cardGroup}.`);
  }
  return columns;
}

function getCards(group) {
  const directCards = Array.from(
    group.querySelectorAll(":scope > [data-movable-card]"),
  );
  const columnCards = getColumns(group).flatMap((column) => Array.from(
    column.querySelectorAll(":scope > [data-movable-card]"),
  ));
  return [...directCards, ...columnCards];
}

function getGroupOrder(group) {
  return Object.fromEntries(
    getColumns(group).map((column) => [
      column.dataset.cardColumn,
      Array.from(
        column.querySelectorAll(":scope > [data-movable-card]"),
      ).map((card) => card.dataset.movableCard),
    ]),
  );
}

function readSavedOrder() {
  const prefix = `${orderCookieName}=`;
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  if (!cookie) {
    return {};
  }

  try {
    const savedOrder = JSON.parse(
      decodeURIComponent(cookie.slice(prefix.length)),
    );
    if (
      savedOrder === null
      || typeof savedOrder !== "object"
      || Array.isArray(savedOrder)
    ) {
      throw new TypeError("O cookie de ordem dos cartões não contém um objeto.");
    }
    return savedOrder;
  } catch (error) {
    console.warn("Não foi possível ler a ordem salva dos cartões.", error);
    return {};
  }
}

function appendSavedIds(requestedIds, column, cardsById, assignedIds, order) {
  if (!Array.isArray(requestedIds)) {
    return;
  }

  requestedIds.forEach((id) => {
    if (
      typeof id !== "string"
      || !cardsById.has(id)
      || assignedIds.has(id)
    ) {
      return;
    }
    assignedIds.add(id);
    order.get(column.dataset.cardColumn).push(id);
  });
}

function restoreGroupOrder(group, savedOrder) {
  const columns = getColumns(group);
  const cards = getCards(group);
  const cardIds = cards.map((card) => card.dataset.movableCard);
  if (cardIds.some((id) => !id) || new Set(cardIds).size !== cardIds.length) {
    throw new Error(`IDs inválidos ou duplicados no grupo ${group.dataset.cardGroup}.`);
  }

  const cardsById = new Map(cards.map((card) => [card.dataset.movableCard, card]));
  const order = new Map(columns.map((column) => [column.dataset.cardColumn, []]));
  const assignedIds = new Set();
  const requestedOrder = savedOrder[group.dataset.cardGroup];

  if (Array.isArray(requestedOrder)) {
    requestedOrder.forEach((id, index) => {
      appendSavedIds(
        [id],
        columns[index % columns.length],
        cardsById,
        assignedIds,
        order,
      );
    });
  } else if (
    requestedOrder !== null
    && typeof requestedOrder === "object"
  ) {
    columns.forEach((column) => {
      appendSavedIds(
        requestedOrder[column.dataset.cardColumn],
        column,
        cardsById,
        assignedIds,
        order,
      );
    });
  }

  cards.forEach((card) => {
    if (assignedIds.has(card.dataset.movableCard)) {
      return;
    }
    const defaultColumn = columns.find(
      (column) => column.dataset.cardColumn === card.dataset.defaultColumn,
    );
    if (!defaultColumn) {
      throw new Error(`Coluna inicial inválida no cartão ${card.dataset.movableCard}.`);
    }
    assignedIds.add(card.dataset.movableCard);
    order.get(defaultColumn.dataset.cardColumn).push(card.dataset.movableCard);
  });

  columns.forEach((column) => {
    const cardsForColumn = order
      .get(column.dataset.cardColumn)
      .map((id) => cardsById.get(id));
    column.replaceChildren(...cardsForColumn);
  });
}

function cardLabel(card) {
  return card.dataset.movableLabel
    || card.querySelector("h2, h3")?.textContent.trim()
    || card.dataset.movableCard;
}

function saveOrder() {
  const order = Object.fromEntries(
    cardGroups.map((group) => [group.dataset.cardGroup, getGroupOrder(group)]),
  );
  const cookieValue = `${orderCookieName}=${encodeURIComponent(JSON.stringify(order))}`;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${cookieValue}; Max-Age=${orderCookieMaxAge}; Path=/; SameSite=Lax${secure}`;

  const saved = document.cookie
    .split(";")
    .map((part) => part.trim())
    .includes(cookieValue);
  if (!saved) {
    console.error("Não foi possível salvar a ordem dos cartões nos cookies.");
  }
  return saved;
}

function announceMove(card, column) {
  const cards = Array.from(
    column.querySelectorAll(":scope > [data-movable-card]"),
  );
  const position = cards.indexOf(card) + 1;
  const label = column.dataset.cardColumnLabel || column.dataset.cardColumn;
  const saved = saveOrder();
  moveStatus.textContent = saved
    ? `${cardLabel(card)} movido para a coluna ${label}, posição ${position} de ${cards.length}. Posição salva para a próxima visita.`
    : `${cardLabel(card)} movido para a coluna ${label}, posição ${position} de ${cards.length}, mas não foi possível salvar a posição nos cookies.`;
}

function setDropTarget(drag, target) {
  if (drag.dropTarget === target) {
    return;
  }
  drag.dropTarget?.classList.remove("is-card-drop-target");
  drag.dropTarget = target;
  drag.dropTarget?.classList.add("is-card-drop-target");
}

function createDragPreview(drag, event) {
  const bounds = drag.card.getBoundingClientRect();
  const preview = drag.card.cloneNode(true);
  preview.classList.remove("is-card-dragging", "is-card-drop-target");
  preview.classList.add("card-drag-preview");
  preview.removeAttribute("id");
  preview.removeAttribute("data-movable-card");
  preview.removeAttribute("data-default-column");
  preview.removeAttribute("data-movable-label");
  preview.querySelectorAll("[id]").forEach((element) => {
    element.removeAttribute("id");
  });
  preview.setAttribute("aria-hidden", "true");
  preview.setAttribute("inert", "");
  preview.style.left = `${event.clientX - drag.offsetX}px`;
  preview.style.top = `${event.clientY - drag.offsetY}px`;
  preview.style.width = `${bounds.width}px`;
  preview.style.height = `${bounds.height}px`;
  drag.group.append(preview);
  drag.preview = preview;
}

function moveDragPreview(drag, event) {
  drag.preview.style.left = `${event.clientX - drag.offsetX}px`;
  drag.preview.style.top = `${event.clientY - drag.offsetY}px`;
}

function startPointerDrag(event) {
  if (event.button !== 0 || activeDrag) {
    return;
  }

  const handle = event.currentTarget;
  const card = handle.closest("[data-movable-card]");
  const column = card?.parentElement;
  const group = column?.parentElement;
  if (
    !card
    || !column?.matches("[data-card-column]")
    || !group?.matches("[data-card-group]")
  ) {
    throw new Error("Não foi possível identificar a coluna do cartão.");
  }

  event.preventDefault();
  handle.focus({ preventScroll: true });
  activeDrag = {
    card,
    group,
    handle,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    offsetX: event.clientX - card.getBoundingClientRect().left,
    offsetY: event.clientY - card.getBoundingClientRect().top,
    initialOrder: JSON.stringify(getGroupOrder(group)),
    dropTarget: null,
    preview: null,
    moved: false,
  };
}

function movePointerDrag(event) {
  const drag = activeDrag;
  if (!drag || drag.pointerId !== event.pointerId) {
    return;
  }
  if (!drag.moved) {
    const distance = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    if (distance < dragThreshold) {
      return;
    }
    drag.moved = true;
    drag.card.classList.add("is-card-dragging");
    createDragPreview(drag, event);
  }

  moveDragPreview(drag, event);
  const hovered = document.elementFromPoint(event.clientX, event.clientY);
  const targetCard = hovered?.closest("[data-movable-card]");
  const targetColumn = targetCard?.parentElement.matches("[data-card-column]")
    ? targetCard.parentElement
    : hovered?.closest("[data-card-column]");
  if (!targetColumn || targetColumn.parentElement !== drag.group) {
    setDropTarget(drag, null);
    return;
  }
  if (targetCard === drag.card) {
    setDropTarget(drag, null);
    return;
  }

  setDropTarget(drag, targetCard || targetColumn);
  if (!targetCard) {
    targetColumn.append(drag.card);
    return;
  }

  const bounds = targetCard.getBoundingClientRect();
  const insertAfter = event.clientY > bounds.top + bounds.height / 2;
  const reference = insertAfter ? targetCard.nextElementSibling : targetCard;
  if (
    targetColumn === drag.card.parentElement
    && (
      reference === drag.card
      || (!insertAfter && drag.card.nextElementSibling === targetCard)
    )
  ) {
    return;
  }
  targetColumn.insertBefore(drag.card, reference);
}

function finishPointerDrag(event) {
  const drag = activeDrag;
  if (!drag || drag.pointerId !== event.pointerId) {
    return;
  }

  const currentOrder = JSON.stringify(getGroupOrder(drag.group));
  const changed = currentOrder !== drag.initialOrder;
  drag.card.classList.remove("is-card-dragging");
  drag.preview?.remove();
  setDropTarget(drag, null);
  activeDrag = undefined;
  if (changed) {
    announceMove(drag.card, drag.card.parentElement);
  }
}

function moveWithKeyboard(event, card, group, handle) {
  const columns = getColumns(group);
  const column = card.parentElement;
  const columnIndex = columns.indexOf(column);
  const cards = Array.from(column.querySelectorAll(":scope > [data-movable-card]"));
  const index = cards.indexOf(card);
  let targetColumn = column;
  let reference;

  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    const offset = event.key === "ArrowUp" ? -1 : 1;
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= cards.length) {
      return;
    }
    reference = offset < 0 ? cards[targetIndex] : cards[targetIndex + 1] ?? null;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const offset = event.key === "ArrowLeft" ? -1 : 1;
    const targetColumnIndex = columnIndex + offset;
    if (targetColumnIndex < 0 || targetColumnIndex >= columns.length) {
      return;
    }
    targetColumn = columns[targetColumnIndex];
    const targetCards = Array.from(
      targetColumn.querySelectorAll(":scope > [data-movable-card]"),
    );
    reference = targetCards[index] ?? null;
  } else {
    return;
  }

  event.preventDefault();
  targetColumn.insertBefore(card, reference);
  handle.focus({ preventScroll: true });
  announceMove(card, targetColumn);
}

function addMoveHandle(card, group) {
  const handle = document.createElement("button");
  const title = cardLabel(card);
  handle.type = "button";
  handle.className = "card-move-handle";
  handle.textContent = "::";
  handle.title =
    "Arraste entre colunas; use cima/baixo para ordenar e esquerda/direita para trocar de coluna.";
  handle.setAttribute(
    "aria-label",
    `Mover cartão ${title} entre colunas e linhas. Arraste ou use as setas para reposicionar.`,
  );

  handle.addEventListener("pointerdown", startPointerDrag);
  handle.addEventListener("keydown", (event) => {
    moveWithKeyboard(event, card, group, handle);
  });
  card.classList.add("movable-card");
  card.append(handle);
}

const savedOrder = readSavedOrder();
cardGroups.forEach((group) => {
  restoreGroupOrder(group, savedOrder);
  getCards(group).forEach((card) => addMoveHandle(card, group));
});

document.addEventListener("pointermove", movePointerDrag);
document.addEventListener("pointerup", finishPointerDrag);
document.addEventListener("pointercancel", finishPointerDrag);
