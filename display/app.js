import { alerts } from "./alerts.js";
import { alertTranslations } from "./alert-translations.js";

const fields = {
  instant: document.querySelector("#instant"),
  average: document.querySelector("#average"),
  range: document.querySelector("#range"),
  odometer: document.querySelector("#odometer"),
  averageSpeed: document.querySelector("#average-speed"),
  currentSpeed: document.querySelector("#current-speed"),
  temperature: document.querySelector("#temperature"),
};

const outputs = {
  instant: document.querySelector("#instant-output"),
  average: document.querySelector("#average-output"),
  range: document.querySelector("#range-output"),
  odometer: document.querySelector("#odometer-output"),
  averageSpeed: document.querySelector("#average-speed-output"),
  currentSpeed: document.querySelector("#current-speed-output"),
  temperature: document.querySelector("#temperature-output"),
};

const readingElements = {
  routeIcon: document.querySelector("#reading-route-icon"),
  chevronBefore: document.querySelector("#reading-chevron-before"),
  value: document.querySelector("#reading-value"),
  chevronAfter: document.querySelector("#reading-chevron-after"),
  fuelIcon: document.querySelector("#reading-fuel-icon"),
};

const pages = [
  {
    label: "AUTONOMIA",
    value: (reading) => `${reading.range} km`,
    calibrationField: "range",
    calibratingValue: () => "--- km",
    readingIcon: "fuel",
  },
  {
    label: "ODÔMETRO",
    value: (reading) => `${reading.odometer} km`,
    calibrationField: "odometer",
    calibratingValue: () => "--- km",
    readingIcon: "route",
  },
  {
    label: "CONSUMO MÉDIO",
    value: (reading) => `${reading.average} ${reading.consumptionUnit}`,
    calibrationField: "average",
    calibratingValue: (reading) => `--- ${reading.consumptionUnit}`,
  },
  {
    label: "CONSUMO ATUAL",
    value: (reading) =>
      reading.currentSpeed >= 30
        ? `${reading.instant} ${reading.consumptionUnit}`
        : `---,- ${reading.consumptionUnit}`,
    calibrationField: "instant",
    calibratingValue: (reading) => `---,- ${reading.consumptionUnit}`,
  },
  {
    label: "VELOCIDADE MÉDIA",
    value: (reading) => `${reading.averageSpeed} km/h`,
    calibrationField: "averageSpeed",
    calibratingValue: () => "--- km/h",
    readingIcon: "route",
  },
];

let page = 0;
let settingsMode = false;
let selectedSettingIndex = 0;
let timeOffsetMinutes = 0;
let dateOffsetDays = 0;
let consumptionUnit = "kmL";
let contrastLevel = 3;
let alertIndex = 0;
let alertTimer;
let doorAlertTimer;
let alertSequenceActive = false;
let currentAlertIsDoorOpen = false;
let uncalibratedFields = new Set();

const tripDataFields = {
  instant: 0,
  average: 0,
  range: 0,
  odometer: 0,
  averageSpeed: 0,
  currentSpeed: 0,
};

const calibrationFields = new Set([
  "instant",
  "average",
  "range",
  "odometer",
  "averageSpeed",
]);

function adjustedDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + timeOffsetMinutes);
  date.setDate(date.getDate() + dateOffsetDays);
  return date;
}

function formatTime() {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(adjustedDate());
}

function formatDate() {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(adjustedDate()).replaceAll("/", "-");
}

function formatConsumption(value) {
  if (consumptionUnit === "kmL") {
    return value > 0
      ? (100 / value).toFixed(1).replace(".", ",")
      : "--";
  }
  return value.toFixed(1).replace(".", ",");
}

function formatAverageConsumption(value) {
  if (consumptionUnit === "kmL") {
    return value > 0 ? String(Math.round(100 / value)) : "--";
  }
  return String(Math.round(value));
}

const settings = [
  {
    label: "DATA",
    value: formatDate,
    adjust: () => {
      dateOffsetDays += 1;
    },
  },
  {
    label: "HORA",
    value: formatTime,
    adjust: () => {
      timeOffsetMinutes += 1;
    },
  },
  {
    label: "UNIDADES",
    value: () => consumptionUnit === "l100" ? "L/100 KM" : "KM/L",
    adjust: () => {
      consumptionUnit = consumptionUnit === "l100" ? "kmL" : "l100";
    },
  },
  {
    label: "CONTRASTE",
    value: () => `${contrastLevel}/5`,
    adjust: () => {
      contrastLevel = (contrastLevel % 5) + 1;
      document.querySelector(".lcd").style.setProperty(
        "--lcd-contrast",
        String(0.8 + (contrastLevel - 1) * 0.1),
      );
    },
  },
];

function currentValues() {
  return {
    instant: formatConsumption(Number(fields.instant.value)),
    average: formatAverageConsumption(Number(fields.average.value)),
    consumptionUnit: consumptionUnit === "l100" ? "L/100" : "KM/L",
    range: Number(fields.range.value),
    odometer: Number(fields.odometer.value),
    averageSpeed: Number(fields.averageSpeed.value),
    currentSpeed: Number(fields.currentSpeed.value),
    temperature: Number(fields.temperature.value),
  };
}

function render() {
  const value = currentValues();
  const selectedSetting = settings[selectedSettingIndex];
  const selectedPage = pages[page];
  const label = settingsMode ? selectedSetting.label : selectedPage.label;
  const reading = settingsMode
    ? selectedSetting.value()
    : uncalibratedFields.has(selectedPage.calibrationField)
      ? selectedPage.calibratingValue(value)
      : selectedPage.value(value);
  const showRouteIcon = !settingsMode && selectedPage.readingIcon === "route";
  const showFuelIcon = !settingsMode && selectedPage.readingIcon === "fuel";

  readingElements.value.textContent = reading;
  readingElements.routeIcon.toggleAttribute("hidden", !showRouteIcon);
  readingElements.chevronBefore.toggleAttribute("hidden", !showRouteIcon);
  readingElements.chevronAfter.toggleAttribute("hidden", !showFuelIcon);
  readingElements.fuelIcon.toggleAttribute("hidden", !showFuelIcon);
  document.querySelector("#page-label").textContent = label;
  document.querySelector("#temperature-display").textContent = `${value.temperature}°`;
  document.querySelectorAll(".page-tab").forEach((tab, index) => {
    tab.setAttribute("aria-pressed", String(index === page));
  });

  document.querySelector("#page-indicator").textContent = settingsMode
    ? `CONFIG. ${selectedSettingIndex + 1}/${settings.length}`
    : `TELA ${page + 1}/${pages.length}`;
  document.querySelector("#settings-help").textContent = settingsMode
    ? "SET navega · ADJ altera · haste curta volta às telas; haste por 4 s reinicia a calibração."
    : uncalibratedFields.size > 0
      ? "CALIBRANDO: ajuste os controles de viagem. Haste por 4 s reinicia; SET por 4 s abre opções."
      : "SET por 4 s abre opções; a haste avança telas e, por 4 s, apaga os dados e reinicia a calibração.";
  outputs.instant.textContent = uncalibratedFields.has("instant")
    ? "--- L/100 km"
    : `${Number(fields.instant.value).toFixed(1).replace(".", ",")} L/100 km`;
  outputs.average.textContent = uncalibratedFields.has("average")
    ? "--- L/100 km"
    : `${Number(fields.average.value).toFixed(1).replace(".", ",")} L/100 km`;
  outputs.range.textContent = uncalibratedFields.has("range") ? "--- km" : `${value.range} km`;
  outputs.odometer.textContent = uncalibratedFields.has("odometer")
    ? "--- km"
    : `${value.odometer} km`;
  outputs.averageSpeed.textContent = uncalibratedFields.has("averageSpeed")
    ? "--- km/h"
    : `${value.averageSpeed} km/h`;
  outputs.currentSpeed.textContent = `${value.currentSpeed} km/h`;
  outputs.temperature.textContent = `${value.temperature} °C`;
}

function updateClock() {
  document.querySelector("#clock").textContent = formatTime();
}

function navigateSettings() {
  if (!settingsMode) {
    return;
  }
  selectedSettingIndex = (selectedSettingIndex + 1) % settings.length;
  render();
}

function bindLongPress(button, onLongPress, onShortPress) {
  let holdTimer;
  let longPressTriggered = false;
  let keyboardActive = false;
  let suppressKeyboardClick = false;
  let activePointerId;

  function cancelHold() {
    if (holdTimer !== undefined) {
      window.clearTimeout(holdTimer);
      holdTimer = undefined;
    }
  }

  function startHold() {
    cancelHold();
    longPressTriggered = false;
    holdTimer = window.setTimeout(() => {
      holdTimer = undefined;
      longPressTriggered = true;
      onLongPress();
    }, 4000);
  }

  function finishPointer(event) {
    if (event.pointerId === activePointerId) {
      activePointerId = undefined;
      cancelHold();
    }
  }

  button.addEventListener("pointerdown", (event) => {
    if (event.isPrimary && event.button === 0) {
      activePointerId = event.pointerId;
      startHold();
    }
  });

  button.addEventListener("pointerleave", finishPointer);
  window.addEventListener("pointerup", finishPointer);
  window.addEventListener("pointercancel", (event) => {
    if (event.pointerId === activePointerId) {
      activePointerId = undefined;
      cancelHold();
      longPressTriggered = false;
    }
  });

  button.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      keyboardActive = true;
      startHold();
    }
  });

  button.addEventListener("keyup", (event) => {
    if ((event.key !== "Enter" && event.key !== " ") || !keyboardActive) {
      return;
    }
    event.preventDefault();
    keyboardActive = false;
    cancelHold();
    if (longPressTriggered) {
      longPressTriggered = false;
    } else {
      onShortPress();
    }
    suppressKeyboardClick = true;
    window.setTimeout(() => {
      suppressKeyboardClick = false;
    }, 0);
  });

  button.addEventListener("click", (event) => {
    if (keyboardActive) {
      return;
    }
    if (event.detail === 0 && suppressKeyboardClick) {
      suppressKeyboardClick = false;
      return;
    }
    if (longPressTriggered) {
      longPressTriggered = false;
      return;
    }
    onShortPress();
  });
}

function resetTripData() {
  Object.entries(tripDataFields).forEach(([name, value]) => {
    fields[name].value = String(value);
  });
  uncalibratedFields = new Set(calibrationFields);
  render();
}

bindLongPress(
  document.querySelector("#settings-select"),
  () => {
    if (!settingsMode) {
      settingsMode = true;
      selectedSettingIndex = 0;
      render();
    }
  },
  navigateSettings,
);

document.querySelector("#settings-adjust").addEventListener("click", () => {
  if (settingsMode) {
    settings[selectedSettingIndex].adjust();
    updateClock();
    render();
  }
});

bindLongPress(
  document.querySelector("#stalk-next-screen"),
  resetTripData,
  () => {
    page = (page + 1) % pages.length;
    settingsMode = false;
    render();
  },
);

document.querySelectorAll(".page-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    page = Number(tab.dataset.pageTab);
    settingsMode = false;
    render();
  });
});

Object.entries(fields).forEach(([name, input]) => {
  input.addEventListener("input", () => {
    uncalibratedFields.delete(name);
    render();
  });
});

const alertToast = document.querySelector("#alert-toast");
const alertMessage = document.querySelector("#alert-message");
const doorOpenVisual = document.querySelector("#door-open-visual");
const alertStatus = document.querySelector("#alert-status");
const startAlertsButton = document.querySelector("#start-alerts");
const showDoorAlertButton = document.querySelector("#show-door-alert");
const stopAlertsButton = document.querySelector("#stop-alerts");
const doorControls = [...document.querySelectorAll(".door-toggle")];
const doorIconSources = {
  "front-left": "./assets/car-door-front-left.png?v=2",
  "front-right": "./assets/car-door-front-right.png?v=2",
  "rear-left": "./assets/car-door-rear-left.png?v=2",
  "rear-right": "./assets/car-door-rear-right.png?v=2",
};
const doorLabels = {
  "front-left": "dianteira esquerda (motorista)",
  "front-right": "dianteira direita (passageiro)",
  "rear-left": "traseira esquerda",
  "rear-right": "traseira direita",
};
const doorSpritePlacements = {
  "front-left": { x: 0, y: 1 },
  "front-right": { x: 60, y: 1 },
  "rear-left": { x: 4, y: 0 },
  "rear-right": { x: 60, y: 0 },
};
const doorSprites = new Map();

for (const [position, source] of Object.entries(doorIconSources)) {
  const sprite = new Image();
  sprite.src = source;
  await sprite.decode();
  doorSprites.set(position, sprite);
}

function getOpenDoors() {
  return doorControls
    .filter((control) => control.getAttribute("aria-pressed") === "true")
    .map((control) => {
      const position = control.dataset.door;
      if (!doorIconSources[position]) {
        throw new Error(`Posição de porta desconhecida: ${position}`);
      }
      return position;
    });
}

function createDoorSprite(openDoors) {
  const sprites = openDoors.map((position) => {
    const sprite = doorSprites.get(position);
    if (!sprite) {
      throw new Error(`Sprite de porta não carregado: ${position}`);
    }
    return { position, sprite };
  });
  const canvas = document.createElement("canvas");
  canvas.width = 274;
  canvas.height = 302;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Não foi possível criar o canvas para combinar os sprites das portas.");
  }

  // The source sprites are tightly cropped, so align them by the car body.
  sprites.forEach(({ position, sprite }) => {
    const placement = doorSpritePlacements[position];
    if (!placement) {
      throw new Error(`Alinhamento do sprite de porta não definido: ${position}`);
    }
    context.drawImage(sprite, placement.x, placement.y);
  });
  return canvas.toDataURL("image/png");
}

function updateDoorVisual() {
  const openDoors = getOpenDoors();
  if (openDoors.length > 0) {
    doorOpenVisual.src = createDoorSprite(openDoors);
  }

  doorOpenVisual.alt = openDoors.length === 0
    ? "Carro visto de cima sem portas abertas."
    : `Carro visto de cima com ${openDoors.length === 1 ? "a porta" : "as portas"} ${openDoors
      .map((position) => doorLabels[position])
      .join(", ")} ${openDoors.length === 1 ? "aberta" : "abertas"}.`;

  if (currentAlertIsDoorOpen) {
    const hasOpenDoors = openDoors.length > 0;
    doorOpenVisual.toggleAttribute("hidden", !hasOpenDoors);
    alertMessage.hidden = hasOpenDoors;
  }
}

doorControls.forEach((control) => {
  control.addEventListener("click", () => {
    const isOpen = control.getAttribute("aria-pressed") !== "true";
    control.setAttribute("aria-pressed", String(isOpen));
    control.querySelector(".door-toggle-state").textContent = isOpen ? "Aberta" : "Fechada";
    updateDoorVisual();
  });
});

function setDoorAlertVisible(isDoorOpen) {
  currentAlertIsDoorOpen = isDoorOpen;
  alertMessage.hidden = false;
  doorOpenVisual.hidden = true;
  if (isDoorOpen) {
    updateDoorVisual();
  }
}

function finishAlertSequence(message) {
  alertSequenceActive = false;
  currentAlertIsDoorOpen = false;
  window.clearTimeout(alertTimer);
  window.clearTimeout(doorAlertTimer);
  doorAlertTimer = undefined;
  alertToast.hidden = true;
  startAlertsButton.disabled = false;
  stopAlertsButton.disabled = true;
  alertStatus.textContent = message;
}

function showAlert(message, isDoorOpen) {
  alertMessage.textContent = message;
  setDoorAlertVisible(isDoorOpen);
  alertToast.hidden = false;
  alertToast.classList.remove("is-visible");
  void alertToast.offsetWidth;
  alertToast.classList.add("is-visible");
}

function showNextAlert() {
  if (!alertSequenceActive) {
    return;
  }

  if (alertIndex >= alerts.length) {
    finishAlertSequence("Sequência concluída.");
    return;
  }

  const alert = alerts[alertIndex];
  alertIndex += 1;
  showAlert(alertTranslations[alert.key], alert.key === "0x01");
  alertStatus.textContent =
    `Exibindo ${alertIndex} de ${alerts.length}; cada mensagem permanece 5 segundos.`;
  alertTimer = window.setTimeout(showNextAlert, 5000);
}

showDoorAlertButton.addEventListener("click", () => {
  if (getOpenDoors().length === 0) {
    alertStatus.textContent = "Nenhuma porta aberta; alerta não iniciado.";
    return;
  }

  if (alertSequenceActive) {
    finishAlertSequence("Sequência interrompida para exibir o alerta de porta aberta.");
  }
  window.clearTimeout(doorAlertTimer);
  showAlert(alertTranslations["0x01"], true);
  alertStatus.textContent = "Exibindo o alerta de porta aberta por 5 segundos.";
  doorAlertTimer = window.setTimeout(() => {
    doorAlertTimer = undefined;
    currentAlertIsDoorOpen = false;
    alertMessage.hidden = false;
    doorOpenVisual.hidden = true;
    alertToast.hidden = true;
    alertStatus.textContent = "Alerta de porta aberta encerrado.";
  }, 5000);
});

startAlertsButton.addEventListener("click", () => {
  window.clearTimeout(doorAlertTimer);
  doorAlertTimer = undefined;
  alertIndex = 0;
  alertSequenceActive = true;
  startAlertsButton.disabled = true;
  stopAlertsButton.disabled = false;
  showNextAlert();
});

stopAlertsButton.addEventListener("click", () => {
  finishAlertSequence("Sequência interrompida.");
});

updateDoorVisual();
updateClock();
window.setInterval(updateClock, 30_000);
render();
