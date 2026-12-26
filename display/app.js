import { alerts } from "./alerts.js";
import { alertTranslations } from "./alert-translations.js";
import "./site-theme.js?v=2";
import { translate as t } from "./site-language.js?v=4";
import "./comments.js?v=11";
import "./card-movement.js?v=8";

const pixPayloadResponse = await fetch("./assets/pix-payload.txt");
if (!pixPayloadResponse.ok) {
  throw new Error(`Não foi possível carregar o código Pix: ${pixPayloadResponse.status}`);
}
const pixPayload = (await pixPayloadResponse.text()).trim();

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

const clock = document.querySelector("#clock");
const clockHours = document.querySelector("#clock-hours");
const clockMinutes = document.querySelector("#clock-minutes");
const clockSeparator = document.querySelector(".clock-separator");
const clockPeriod = document.querySelector("#clock-period");
const pageLabel = document.querySelector("#page-label");
const settingsHelp = document.querySelector("#settings-help");
const settingsDisplay = document.querySelector("#settings-display");
const settingsLabel = document.querySelector("#settings-label");
const settingsValue = document.querySelector("#settings-value");
const lcd = document.querySelector(".lcd");
const temperatureDisplay = document.querySelector("#temperature-display");

const readingElements = {
  routeIcon: document.querySelector("#reading-route-icon"),
  chevronBefore: document.querySelector("#reading-chevron-before"),
  value: document.querySelector("#reading-value"),
  chevronAfter: document.querySelector("#reading-chevron-after"),
  fuelIcon: document.querySelector("#reading-fuel-icon"),
};
const radioElements = {
  image: document.querySelector("#radio-image"),
  ejectButton: document.querySelector("#radio-eject"),
  line: document.querySelector("#radio-line"),
  band: document.querySelector("#radio-band-display"),
  memory: document.querySelector("#radio-memory-display"),
  rdsDisplay: document.querySelector("#radio-rds-display"),
  taDisplay: document.querySelector("#radio-ta-display"),
  loudnessDisplay: document.querySelector("#radio-loudness-display"),
  toggle: document.querySelector("#radio-toggle"),
  audioMenuButton: document.querySelector("#radio-audio-menu"),
  sourceButton: document.querySelector("#radio-source"),
  bankNext: document.querySelector("#radio-bank-next"),
  manualTuneToggle: document.querySelector("#radio-man-toggle"),
  memoryPresets: Array.from(document.querySelectorAll(".radio-memory-preset")),
  tuneUp: document.querySelector("#rd4-tune-up"),
  tuneDown: document.querySelector("#rd4-tune-down"),
  volumeUp: document.querySelector("#rd4-volume-up"),
  volumeDown: document.querySelector("#rd4-volume-down"),
  frequencyDown: document.querySelector("#radio-frequency-down"),
  frequencyUp: document.querySelector("#radio-frequency-up"),
  rdsToggle: document.querySelector("#radio-rds-toggle"),
  taToggle: document.querySelector("#radio-ta-toggle"),
  status: document.querySelector("#radio-status"),
  memoryMenu: document.querySelector("#radio-memory-menu"),
};
const cdElements = {
  display: document.querySelector("#cd-playback"),
  disc: document.querySelector("#cd-disc"),
  time: document.querySelector("#cd-time-display"),
  trackDisplay: document.querySelector("#cd-track-display"),
};
const audioMenuElements = {
  display: document.querySelector("#audio-menu-display"),
  label: document.querySelector("#audio-menu-label"),
  minus: document.querySelector("#audio-menu-minus"),
  bar: document.querySelector("#audio-menu-bar"),
  plus: document.querySelector("#audio-menu-plus"),
  value: document.querySelector("#audio-menu-value"),
  fill: document.querySelector("#audio-menu-fill"),
  markerTop: document.querySelector("#audio-menu-marker-top"),
  markerBottom: document.querySelector("#audio-menu-marker-bottom"),
};
const multimediaElements = {
  memoryUp: document.querySelector("#media-memory-up"),
  memoryDown: document.querySelector("#media-memory-down"),
  source: document.querySelector("#media-source"),
  seekDown: document.querySelector("#media-seek-down"),
  seekUp: document.querySelector("#media-seek-up"),
  volumeDown: document.querySelector("#media-volume-down"),
  volumeUp: document.querySelector("#media-volume-up"),
  status: document.querySelector("#multimedia-status"),
  volumeDisplay: document.querySelector("#volume-display"),
  volumeLabel: document.querySelector("#volume-label"),
  volumeBar: document.querySelector("#volume-bar"),
  volumeFill: document.querySelector("#volume-fill"),
  volumePointer: document.querySelector("#volume-pointer"),
  volumeValue: document.querySelector("#volume-value"),
};

// Cell origins are measured from the six glyph rows in sprite-textos.png.
const spriteColumns = [
  131, 213, 294, 375, 456, 537, 618, 699, 780, 862, 943, 1024, 1105,
  1187, 1267, 1349, 1430, 1511, 1592, 1673, 1754, 1835, 1917, 1998, 2079,
  2160,
];
const spriteRows = [235, 361, 486, 611, 735, 859];
const spriteCellWidth = 68;
const spriteBaseFontSize = 40;
const spriteScaleX = 0.36;
const spriteScaleY = 0.4;
const spriteLetterGap = 1.2;
const spriteCellCharacters = [
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  [
    ".", ",", ":", ";", "-", "_", "+", "=", "*", "/", "\\", "?", "!", "@",
    "#", "$", "%", "&", "(", ")", "<", ">", "[", "]", "{", "}",
  ],
  "áàâãéêíóôõúçÁÉÍÓÚÇ",
];
const spriteGlyphCells = new Map();

spriteCellCharacters.forEach((characters, row) => {
  Array.from(characters).forEach((character, column) => {
    spriteGlyphCells.set(character, { row, column });
  });
});
spriteGlyphCells.set("°", { row: 5, column: 0 });
spriteGlyphCells.set("»", { row: 5, column: 2 });

const spriteUppercaseAccents = [
  { character: "Â", base: "A", accent: "â", column: 10 },
  { character: "Ã", base: "A", accent: "ã", column: 11 },
  { character: "Ô", base: "O", accent: "ô", column: 12 },
  { character: "Õ", base: "O", accent: "õ", column: 13 },
];

const {
  glyphs: spriteGlyphs,
  icons: spriteIcons,
  doorBounds,
  cdDiscBounds,
} = await loadSpriteFont(lcd);
cdElements.disc.style.width =
  `${(cdDiscBounds.width * spriteScaleX) / spriteBaseFontSize}em`;
cdElements.disc.style.height =
  `${(cdDiscBounds.height * spriteScaleY) / spriteBaseFontSize}em`;
readingElements.routeIcon.style.setProperty(
  "--sprite-icon-mask",
  `url("${spriteIcons.radar}")`,
);
readingElements.fuelIcon.style.setProperty(
  "--sprite-icon-mask",
  `url("${spriteIcons.fuel}")`,
);

const pages = [
  {
    labelKey: "date",
    value: formatDate,
  },
  {
    labelKey: "range",
    value: (reading) => `${reading.range} km`,
    calibrationField: "range",
    calibratingValue: () => "--- km",
    readingIcon: "fuel",
  },
  {
    labelKey: "odometer",
    value: (reading) => `${reading.odometer} km`,
    calibrationField: "odometer",
    calibratingValue: () => "--- km",
    readingIcon: "route",
  },
  {
    labelKey: "averageConsumption",
    value: (reading) => `${reading.average} ${reading.consumptionUnit}`,
    calibrationField: "average",
    calibratingValue: (reading) => `--- ${reading.consumptionUnit}`,
  },
  {
    labelKey: "currentConsumption",
    value: (reading) =>
      reading.currentSpeed >= 30
        ? `${reading.instant} ${reading.consumptionUnit}`
        : `---,- ${reading.consumptionUnit}`,
    calibrationField: "instant",
    calibratingValue: (reading) => `---,- ${reading.consumptionUnit}`,
  },
  {
    labelKey: "averageSpeed",
    value: (reading) => formatSpeed(reading.averageSpeed),
    calibrationField: "averageSpeed",
    calibratingValue: () => `--- ${speedUnit}`,
    readingIcon: "route",
  },
];

const lcdTranslations = {
  pt: {
    pages: {
      date: "DATA",
      range: "AUTONOMIA",
      odometer: "ODÔMETRO",
      averageConsumption: "CONSUMO MÉDIO",
      currentConsumption: "CONSUMO ATUAL",
      averageSpeed: "VELOCIDADE MÉDIA",
    },
    settings: {
      language: "Idioma",
      speedUnit: "Unid. veloc.",
      temperatureUnit: "Unid. temp.",
      timeFormat: "Formato hora",
      date: "Data",
      time: "Hora",
      units: "Unid. consumo",
      contrast: "Contraste",
    },
  },
  en: {
    pages: {
      date: "DATE",
      range: "RANGE",
      odometer: "ODOMETER",
      averageConsumption: "AVERAGE CONSUMPTION",
      currentConsumption: "CURRENT CONSUMPTION",
      averageSpeed: "AVERAGE SPEED",
    },
    settings: {
      language: "Language",
      speedUnit: "Speed unit",
      temperatureUnit: "Temperature unit",
      timeFormat: "Time format",
      date: "Date",
      time: "Time",
      units: "Consumption",
      contrast: "Contrast",
    },
  },
};

const englishAlertsByKey = new Map(
  alerts.map(({ key, value }) => [key, value]),
);

assertSpriteTextSupported([
  ...Object.values(lcdTranslations).flatMap((language) => [
    ...Object.values(language.pages),
    ...Object.values(language.settings),
  ]),
  ...Object.values(alertTranslations),
  ...alerts.map(({ value }) => value),
  "°C 24h km/h L/100 km ---,-",
  "FM1 FM2 AM M1 M2 M3 M4 M5 M6 MHz kHz",
  "RDS (RDS) TA",
  "BASS TREB LOUD FAD BAL AVC ON OFF -9 +9 R9 F9 L9 0 5",
  "104.10 98.70 96.50 101.30 92.30 105.70 810 720 900 1000 1200 1500",
]);

let page = 0;
let radioActive = false;
let radioBand = "fm";
let radioMemory = "";
let radioMemoryMenuActive = false;
let radioMemoryMenuTimer;
let radioSeekTimer;
let radioRdsMode = "off";
let radioTaActive = false;
let radioManualTuneActive = false;
let audioMenuActive = false;
let audioMenuIndex = 0;
const audioSettings = [
  { key: "bass", label: "BASS", displayLabel: "Bass", min: -9, max: 9 },
  { key: "treble", label: "TREB", displayLabel: "Treb", min: -9, max: 9 },
  { key: "loudness", label: "LOUD", displayLabel: "Loud", type: "toggle" },
  { key: "fader", label: "FAD", displayLabel: "Fad", min: -9, max: 9 },
  { key: "balance", label: "BAL", displayLabel: "Bal", min: -9, max: 9 },
  { key: "avc", label: "AVC", displayLabel: "AVC", min: 0, max: 5 },
];
const audioValues = {
  bass: 0,
  treble: 0,
  loudness: false,
  fader: 0,
  balance: 0,
  avc: 0,
};
let lastMediaSource = "radio";
let cdActive = false;
let cdEjected = false;
let cdPlaying = false;
let cdSpriteFrame = false;
let cdSpriteTimer;
let cdTrackNumber = 1;
let cdElapsedSeconds = 0;
let cdPlaybackStartedAt = 0;
let radioBank = 1;
let mediaSource = "";
let volumeLevel = 6;
let volumeOverlayActive = false;
let volumeOverlayTimer;
let settingsMode = false;
let selectedSettingIndex = 0;
let clockEditingMode = false;
let clockFieldIndex = 0;
let lcdLanguage = "pt";
let speedUnit = "km/h";
let temperatureUnit = "°C";
let timeFormat = "24h";
let timeOffsetMinutes = 0;
let dateOffsetDays = 0;
let dateOffsetMonths = 0;
let dateOffsetYears = 0;
let consumptionUnit = "kmL";
let contrastLevel = 3;
let alertIndex = 0;
let alertTimer;
let doorAlertTimer;
let alertSequenceActive = false;
let currentAlertIsDoorOpen = false;
let uncalibratedFields = new Set();

const radioMemoryCount = 6;
const radioMemoryMenuDuration = 3000;
const radioSeekStepDurationMs = 45;
const maxVolumeLevel = 16;
const radioPresetFrequencies = {
  fm: [104.1, 98.7, 96.5, 101.3, 92.3, 105.7],
  am: [810, 720, 900, 1000, 1200, 1500],
};
const manualRadioTuning = {
  fm: { step: 0.2, min: 87.5, max: 107.9 },
  am: { step: 10, min: 530, max: 1710 },
};
let radioFrequency = radioPresetFrequencies.fm[0];

const simulatorSettingsCookieName = "psa206-simulator-settings";
const simulatorSettingsCookieMaxAge = 60 * 60 * 24 * 365;
let settingsCookieWarningShown = false;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readSimulatorSettings() {
  const prefix = `${simulatorSettingsCookieName}=`;
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!cookie) {
    return null;
  }

  try {
    const savedSettings = JSON.parse(
      decodeURIComponent(cookie.slice(prefix.length)),
    );
    if (!isRecord(savedSettings) || savedSettings.version !== 1) {
      throw new TypeError("Formato ou versão incompatível.");
    }
    return savedSettings;
  } catch (error) {
    console.warn("Não foi possível ler as configurações salvas do simulador.", error);
    return null;
  }
}

function isNumberInRange(value, min, max, integer = false) {
  return typeof value === "number"
    && Number.isFinite(value)
    && value >= min
    && value <= max
    && (!integer || Number.isInteger(value));
}

function restoreSimulatorSettings() {
  const saved = readSimulatorSettings();
  if (!saved) {
    return;
  }

  if (Number.isInteger(saved.page) && saved.page >= 0 && saved.page < pages.length) {
    page = saved.page;
  }

  if (isRecord(saved.lcd)) {
    if (["pt", "en"].includes(saved.lcd.language)) {
      lcdLanguage = saved.lcd.language;
    }
    if (["km/h", "mph"].includes(saved.lcd.speedUnit)) {
      speedUnit = saved.lcd.speedUnit;
    }
    if (["°C", "°F"].includes(saved.lcd.temperatureUnit)) {
      temperatureUnit = saved.lcd.temperatureUnit;
    }
    if (["24h", "12h"].includes(saved.lcd.timeFormat)) {
      timeFormat = saved.lcd.timeFormat;
    }
    if (["kmL", "l100"].includes(saved.lcd.consumptionUnit)) {
      consumptionUnit = saved.lcd.consumptionUnit;
    }
    if (isNumberInRange(saved.lcd.contrastLevel, 1, 5, true)) {
      contrastLevel = saved.lcd.contrastLevel;
      lcd.style.setProperty(
        "--lcd-contrast",
        String(0.8 + (contrastLevel - 1) * 0.1),
      );
    }
    [
      ["timeOffsetMinutes", "timeOffsetMinutes"],
      ["dateOffsetDays", "dateOffsetDays"],
      ["dateOffsetMonths", "dateOffsetMonths"],
      ["dateOffsetYears", "dateOffsetYears"],
    ].forEach(([key, variable]) => {
      const value = saved.lcd[key];
      if (isNumberInRange(value, -100000, 100000, true)) {
        if (variable === "timeOffsetMinutes") {
          timeOffsetMinutes = value;
        } else if (variable === "dateOffsetDays") {
          dateOffsetDays = value;
        } else if (variable === "dateOffsetMonths") {
          dateOffsetMonths = value;
        } else {
          dateOffsetYears = value;
        }
      }
    });
  }

  if (isRecord(saved.demoValues)) {
    Object.entries(fields).forEach(([name, input]) => {
      const value = saved.demoValues[name];
      if (isNumberInRange(value, Number(input.min), Number(input.max))) {
        input.value = String(value);
      }
    });
  }
  if (Array.isArray(saved.uncalibratedFields)) {
    uncalibratedFields = new Set(
      saved.uncalibratedFields.filter((name) => calibrationFields.has(name)),
    );
  }

  if (isRecord(saved.radio)) {
    const radio = saved.radio;
    if (radio.band === "fm" || radio.band === "am") {
      radioBand = radio.band;
    }
    if (
      Number.isInteger(radio.bank)
      && radio.bank >= 1
      && radio.bank <= (radioBand === "fm" ? 2 : 1)
    ) {
      radioBank = radio.bank;
    }
    if (
      radio.memory === ""
      || (typeof radio.memory === "string" && /^[1-6]$/.test(radio.memory))
    ) {
      radioMemory = radio.memory;
    }
    const tuning = manualRadioTuning[radioBand];
    const defaultFrequency = radioPresetFrequencies[radioBand][
      radioMemory ? Number(radioMemory) - 1 : 0
    ];
    radioFrequency = isNumberInRange(
      radio.frequency,
      tuning.min,
      tuning.max,
    )
      ? radio.frequency
      : defaultFrequency;
    if (["off", "rds", "parenthesized"].includes(radio.rdsMode)) {
      radioRdsMode = radio.rdsMode;
    }
    if (typeof radio.taActive === "boolean") {
      radioTaActive = radio.taActive;
    }
    if (typeof radio.manualTuneActive === "boolean") {
      radioManualTuneActive = radio.manualTuneActive;
    }
    if (isRecord(radio.audioValues)) {
      audioSettings.forEach(({ key, min, max, type }) => {
        const value = radio.audioValues[key];
        if (type === "toggle") {
          if (typeof value === "boolean") {
            audioValues[key] = value;
          }
        } else if (isNumberInRange(value, min, max, true)) {
          audioValues[key] = value;
        }
      });
    }
    if (isNumberInRange(radio.volumeLevel, 0, maxVolumeLevel, true)) {
      volumeLevel = radio.volumeLevel;
    }
    if (typeof radio.cdEjected === "boolean") {
      cdEjected = radio.cdEjected;
    }
    if (isNumberInRange(radio.cdTrackNumber, 1, 99, true)) {
      cdTrackNumber = radio.cdTrackNumber;
    }
    if (isNumberInRange(radio.cdElapsedSeconds, 0, Number.MAX_SAFE_INTEGER)) {
      cdElapsedSeconds = radio.cdElapsedSeconds;
    }
    if (typeof radio.mediaSource === "string"
      && ["", "radio", "cd"].includes(radio.mediaSource)) {
      mediaSource = radio.mediaSource;
    }
    if (radio.mediaSource === "cd" && cdEjected) {
      mediaSource = "radio";
    }
    if (radio.lastMediaSource === "radio" || radio.lastMediaSource === "cd") {
      lastMediaSource = cdEjected && radio.lastMediaSource === "cd"
        ? "radio"
        : radio.lastMediaSource;
    }
    radioActive = mediaSource === "radio";
    cdActive = mediaSource === "cd" && !cdEjected;
    cdPlaying = cdActive && radio.cdPlaying === true;
    cdPlaybackStartedAt = cdPlaying ? Date.now() : 0;
  }

  if (Array.isArray(saved.openDoors)) {
    const openDoors = new Set(
      saved.openDoors.filter((position) => doorPositions.includes(position)),
    );
    doorControls.forEach((control) => {
      const isOpen = openDoors.has(control.dataset.door);
      control.setAttribute("aria-pressed", String(isOpen));
      control.querySelector(".door-toggle-state").textContent =
        t(isOpen ? "doorOpen" : "doorClosed");
    });
  }
}

function saveSimulatorSettings() {
  const settings = {
    version: 1,
    page,
    lcd: {
      language: lcdLanguage,
      speedUnit,
      temperatureUnit,
      timeFormat,
      consumptionUnit,
      contrastLevel,
      timeOffsetMinutes,
      dateOffsetDays,
      dateOffsetMonths,
      dateOffsetYears,
    },
    demoValues: Object.fromEntries(
      Object.entries(fields).map(([name, input]) => [name, Number(input.value)]),
    ),
    uncalibratedFields: [...uncalibratedFields],
    radio: {
      mediaSource,
      lastMediaSource,
      band: radioBand,
      bank: radioBank,
      memory: radioMemory,
      frequency: radioFrequency,
      rdsMode: radioRdsMode,
      taActive: radioTaActive,
      manualTuneActive: radioManualTuneActive,
      audioValues: { ...audioValues },
      volumeLevel,
      cdEjected,
      cdTrackNumber,
      cdElapsedSeconds: currentCdElapsedSeconds(),
      cdPlaying,
    },
    openDoors: doorControls
      .filter((control) => control.getAttribute("aria-pressed") === "true")
      .map((control) => control.dataset.door),
  };
  const cookieValue =
    `${simulatorSettingsCookieName}=${encodeURIComponent(JSON.stringify(settings))}`;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${cookieValue}; Max-Age=${simulatorSettingsCookieMaxAge}; Path=/; SameSite=Lax${secure}`;
  const saved = document.cookie
    .split(";")
    .map((part) => part.trim())
    .includes(cookieValue);
  if (!saved && !settingsCookieWarningShown) {
    console.error("Não foi possível salvar as configurações do simulador nos cookies.");
    settingsCookieWarningShown = true;
  }
}

function currentRadioFrequency() {
  const formattedFrequency = radioBand === "fm"
    ? radioFrequency.toFixed(2)
    : String(radioFrequency);
  const unit = radioBand === "fm" ? "MHz" : "kHz";
  return `${formattedFrequency} ${unit}`;
}

function currentRadioBandLabel() {
  return radioBand === "fm" ? `FM${radioBank}` : "AM";
}

function currentRadioRdsText() {
  return radioRdsMode === "rds"
    ? "RDS"
    : radioRdsMode === "parenthesized"
      ? "(RDS)"
      : "";
}

function setRadioIndicatorVisibility(element, isVisible) {
  element.classList.toggle("lcd-indicator-hidden", !isVisible);
  element.setAttribute("aria-hidden", String(!isVisible));
}

function currentCdElapsedSeconds() {
  return cdElapsedSeconds + (cdPlaying
    ? Math.floor((Date.now() - cdPlaybackStartedAt) / 1000)
    : 0);
}

function formatCdElapsedTime() {
  const elapsedSeconds = currentCdElapsedSeconds();
  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function syncRadioControls() {
  const isMultimediaPoweredOn = mediaSource !== "";
  const radioImageSource = cdEjected ? "../cd.png?v=1" : "../RD4.png?v=1";
  if (radioElements.image.getAttribute("src") !== radioImageSource) {
    radioElements.image.setAttribute("src", radioImageSource);
  }
  radioElements.image.alt = cdEjected
    ? `${t("radioName")} · ${t("ejectCd")}`
    : `${t("radioName")} RD4`;
  radioElements.ejectButton.setAttribute("aria-pressed", String(cdEjected));
  radioElements.ejectButton.setAttribute(
    "aria-label",
    t(cdEjected ? "insertCd" : "ejectCd"),
  );
  radioElements.toggle.setAttribute("aria-pressed", String(isMultimediaPoweredOn));
  radioElements.toggle.setAttribute(
    "aria-label",
    t(isMultimediaPoweredOn ? "powerOff" : "powerOn"),
  );
  radioElements.toggle.textContent = isMultimediaPoweredOn
    ? t("powerOff")
    : t("powerOn");
  radioElements.audioMenuButton.disabled = !isMultimediaPoweredOn;
  radioElements.audioMenuButton.setAttribute(
    "aria-pressed",
    String(audioMenuActive),
  );
  radioElements.audioMenuButton.setAttribute(
    "aria-label",
    t(audioMenuActive ? "advanceAudioMenu" : "openAudioMenu"),
  );
  radioElements.bankNext.disabled = !radioActive;
  radioElements.bankNext.textContent = `${currentRadioBandLabel()} ›`;
  radioElements.bankNext.setAttribute(
    "aria-label",
    t("switchBand", { band: currentRadioBandLabel() }),
  );
  radioElements.manualTuneToggle.disabled = !radioActive;
  radioElements.manualTuneToggle.setAttribute(
    "aria-pressed",
    String(radioManualTuneActive),
  );
  radioElements.manualTuneToggle.setAttribute(
    "aria-label",
    radioManualTuneActive
      ? t("manualDisable")
      : t("manualEnable"),
  );
  radioElements.memoryPresets.forEach((button) => {
    const memory = button.dataset.radioMemory;
    button.disabled = !radioActive;
    button.setAttribute("aria-pressed", String(radioActive && radioMemory === memory));
    button.setAttribute(
      "aria-label",
      t("memoryLabel", { memory, band: currentRadioBandLabel() }),
    );
  });
  const canAdjustAudio = audioMenuActive && isMultimediaPoweredOn;
  radioElements.tuneUp.disabled = !radioActive && !canAdjustAudio;
  radioElements.tuneDown.disabled = !radioActive && !canAdjustAudio;
  radioElements.tuneUp.setAttribute(
    "aria-label",
    canAdjustAudio
      ? `${t("volumeUp")} ${audioSettings[audioMenuIndex].label}`
      : t("nextFrequency"),
  );
  radioElements.tuneDown.setAttribute(
    "aria-label",
    canAdjustAudio
      ? `${t("volumeDown")} ${audioSettings[audioMenuIndex].label}`
      : t("previousFrequency"),
  );
  radioElements.volumeUp.disabled = !isMultimediaPoweredOn;
  radioElements.volumeDown.disabled = !isMultimediaPoweredOn;
  const canSeek = radioActive || (mediaSource === "cd" && cdActive);
  radioElements.frequencyDown.disabled = !canSeek;
  radioElements.frequencyUp.disabled = !canSeek;
  radioElements.rdsToggle.disabled = !radioActive;
  const rdsText = currentRadioRdsText();
  radioElements.rdsToggle.setAttribute("aria-pressed", String(rdsText !== ""));
  radioElements.rdsToggle.setAttribute(
    "aria-label",
    rdsText === ""
      ? t("rdsEnable")
      : rdsText === "RDS"
        ? t("rdsCycle")
        : t("rdsDisable"),
  );
  radioElements.taToggle.disabled = !radioActive;
  radioElements.taToggle.setAttribute("aria-pressed", String(radioTaActive));
  radioElements.taToggle.setAttribute(
    "aria-label",
    t(radioTaActive ? "taDisable" : "taEnable"),
  );
  radioElements.status.textContent = radioActive
    ? `${t("radioActive", { band: currentRadioBandLabel() })}`
      + `${radioMemory ? `, ${t("memory", { memory: radioMemory })}` : ""}`
      + `${rdsText === "RDS" ? `, ${t("rdsOn")}` : ""}`
      + `${rdsText === "(RDS)" ? `, ${t("rdsParenthesized")}` : ""}`
      + `${radioTaActive ? `, ${t("taOn")}` : ""}: ${currentRadioFrequency()}.`
    : cdActive
      ? `${t(cdPlaying ? "cdPlaying" : "cdPaused")}: ${t("track", { track: String(cdTrackNumber).padStart(2, "0") })}.`
      : t("radioOff");
}

function syncMultimediaControls() {
  const isMultimediaPoweredOn = mediaSource !== "";
  const sourceIsUnavailable = cdEjected && mediaSource === "radio";
  const sourceName = mediaSource === "radio"
    ? t("radioSource")
    : mediaSource === "cd"
      ? t("cdSource")
      : t("noSource");
  multimediaElements.source.setAttribute(
    "aria-label",
    t("selectSource", { source: sourceName }),
  );
  multimediaElements.source.setAttribute(
    "aria-disabled",
    String(sourceIsUnavailable),
  );
  multimediaElements.memoryUp.setAttribute("aria-disabled", String(!radioActive));
  multimediaElements.memoryDown.setAttribute("aria-disabled", String(!radioActive));
  const canSeek = radioActive || (mediaSource === "cd" && cdActive);
  multimediaElements.seekDown.setAttribute("aria-disabled", String(!canSeek));
  multimediaElements.seekUp.setAttribute("aria-disabled", String(!canSeek));
  multimediaElements.volumeUp.setAttribute(
    "aria-disabled",
    String(!isMultimediaPoweredOn),
  );
  multimediaElements.volumeDown.setAttribute(
    "aria-disabled",
    String(!isMultimediaPoweredOn),
  );
  multimediaElements.memoryUp.setAttribute("aria-label", t("nextMemory"));
  multimediaElements.memoryDown.setAttribute("aria-label", t("previousMemory"));
  multimediaElements.seekUp.setAttribute("aria-label", t("nextTrack"));
  multimediaElements.seekDown.setAttribute("aria-label", t("previousTrack"));
  multimediaElements.volumeUp.setAttribute("aria-label", t("volumeUp"));
  multimediaElements.volumeDown.setAttribute("aria-label", t("volumeDown"));
  radioElements.sourceButton.disabled =
    !isMultimediaPoweredOn || sourceIsUnavailable;
  radioElements.sourceButton.setAttribute(
    "aria-label",
    t("selectSource", { source: sourceName }),
  );
  multimediaElements.status.textContent =
    t("volumeStatus", { source: sourceName, volume: volumeLevel });
}

function closeRadioMemoryMenu() {
  radioMemoryMenuActive = false;
  window.clearTimeout(radioMemoryMenuTimer);
  radioMemoryMenuTimer = undefined;
}

function closeAudioMenu() {
  if (!audioMenuActive) {
    return;
  }
  audioMenuActive = false;
  audioMenuIndex = 0;
  syncRadioControls();
}

function openRadioMemoryMenu() {
  radioMemoryMenuActive = true;
  window.clearTimeout(radioMemoryMenuTimer);
  radioMemoryMenuTimer = window.setTimeout(() => {
    radioMemoryMenuActive = false;
    radioMemoryMenuTimer = undefined;
    render();
  }, radioMemoryMenuDuration);
}

function pauseCdPlayback() {
  if (cdPlaying) {
    cdElapsedSeconds = currentCdElapsedSeconds();
    cdPlaybackStartedAt = 0;
    cdPlaying = false;
  }
}

function updateCdDiscSprite() {
  const frame = cdPlaying && cdSpriteFrame ? "playing" : "paused";
  if (cdElements.disc.dataset.spriteFrame === frame) {
    return;
  }

  const sprite = frame === "playing" ? spriteIcons.cdPlaying : spriteIcons.cdPaused;
  cdElements.disc.style.setProperty("--sprite-icon-mask", `url("${sprite}")`);
  cdElements.disc.dataset.spriteFrame = frame;
}

function syncCdDiscAnimation() {
  if (cdPlaying && cdSpriteTimer === undefined) {
    cdSpriteFrame = false;
    cdSpriteTimer = window.setInterval(() => {
      cdSpriteFrame = !cdSpriteFrame;
      updateCdDiscSprite();
    }, 500);
  } else if (!cdPlaying && cdSpriteTimer !== undefined) {
    window.clearInterval(cdSpriteTimer);
    cdSpriteTimer = undefined;
    cdSpriteFrame = false;
  }
  updateCdDiscSprite();
}

function selectMediaSource(source) {
  if (source === "cd" && cdEjected) {
    return;
  }
  cancelRadioSeek();
  closeRadioMemoryMenu();
  closeAudioMenu();
  volumeOverlayActive = false;
  window.clearTimeout(volumeOverlayTimer);
  volumeOverlayTimer = undefined;
  mediaSource = source;
  lastMediaSource = source;
  if (source === "radio") {
    pauseCdPlayback();
    radioActive = true;
    cdActive = false;
  } else {
    pauseCdPlayback();
    radioActive = false;
    cdActive = true;
    cdTrackNumber = 1;
    cdElapsedSeconds = 0;
    cdPlaying = true;
    cdPlaybackStartedAt = Date.now();
  }
  syncRadioControls();
  syncMultimediaControls();
  render();
}

function turnOffMultimedia() {
  cancelRadioSeek();
  closeRadioMemoryMenu();
  closeAudioMenu();
  volumeOverlayActive = false;
  window.clearTimeout(volumeOverlayTimer);
  volumeOverlayTimer = undefined;
  lastMediaSource = mediaSource;
  pauseCdPlayback();
  mediaSource = "";
  radioActive = false;
  cdActive = false;
  syncRadioControls();
  syncMultimediaControls();
  render();
}

function toggleCdEject() {
  cdEjected = !cdEjected;
  if (cdEjected) {
    if (lastMediaSource === "cd") {
      lastMediaSource = "radio";
    }
    if (mediaSource === "cd") {
      selectMediaSource("radio");
      return;
    }
    syncRadioControls();
    syncMultimediaControls();
    render();
    return;
  }
  selectMediaSource("cd");
}

function adjustVolume(amount) {
  if (mediaSource === "") {
    return;
  }
  closeAudioMenu();
  closeRadioMemoryMenu();
  volumeLevel = Math.max(0, Math.min(maxVolumeLevel, volumeLevel + amount));
  volumeOverlayActive = true;
  window.clearTimeout(volumeOverlayTimer);
  volumeOverlayTimer = window.setTimeout(() => {
    volumeOverlayActive = false;
    volumeOverlayTimer = undefined;
    render();
  }, 3000);
  syncMultimediaControls();
  render();
}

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
  const day = date.getDate();
  date.setDate(1);
  date.setFullYear(date.getFullYear() + dateOffsetYears);
  date.setMonth(date.getMonth() + dateOffsetMonths);
  const lastDayOfMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  date.setDate(Math.min(day, lastDayOfMonth) + dateOffsetDays);
  date.setMinutes(date.getMinutes() + timeOffsetMinutes);
  return date;
}

function formatTimeParts() {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: timeFormat === "24h" ? "h23" : "h12",
  }).formatToParts(adjustedDate());
  return {
    hours: parts.find((part) => part.type === "hour")?.value ?? "",
    minutes: parts.find((part) => part.type === "minute")?.value ?? "",
    period: parts.find((part) => part.type === "dayPeriod")?.value ?? "",
  };
}

function formatTime() {
  const { hours, minutes, period } = formatTimeParts();
  return `${hours}:${minutes}${period ? ` ${period}` : ""}`;
}

function formatSpeed(value) {
  const displayedSpeed = speedUnit === "mph"
    ? Math.round(value * 0.621371)
    : value;
  return `${displayedSpeed} ${speedUnit}`;
}

function convertTemperature(value) {
  return temperatureUnit === "°F"
    ? Math.round(value * 9 / 5 + 32)
    : value;
}

function formatTemperature(value) {
  return `${convertTemperature(value)}${temperatureUnit}`;
}

function formatLcdTemperature(value) {
  return `${convertTemperature(value)}°`;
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
    labelKey: "language",
    value: () => lcdLanguage === "pt" ? "Português" : "English",
    adjust: () => {
      lcdLanguage = lcdLanguage === "pt" ? "en" : "pt";
    },
  },
  {
    labelKey: "speedUnit",
    value: () => speedUnit,
    adjust: () => {
      speedUnit = speedUnit === "km/h" ? "mph" : "km/h";
    },
  },
  {
    labelKey: "temperatureUnit",
    value: () => temperatureUnit,
    adjust: () => {
      temperatureUnit = temperatureUnit === "°C" ? "°F" : "°C";
    },
  },
  {
    labelKey: "timeFormat",
    value: () => timeFormat,
    adjust: () => {
      timeFormat = timeFormat === "24h" ? "12h" : "24h";
    },
  },
  {
    labelKey: "units",
    value: () => consumptionUnit === "l100" ? "L/100 KM" : "KM/L",
    adjust: () => {
      consumptionUnit = consumptionUnit === "l100" ? "kmL" : "l100";
    },
  },
  {
    labelKey: "contrast",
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

const clockEditingFields = [
  {
    section: "time",
    segment: 0,
    adjust: () => {
      timeOffsetMinutes += 60;
    },
  },
  {
    section: "time",
    segment: 1,
    adjust: () => {
      timeOffsetMinutes += 1;
    },
  },
  {
    section: "date",
    segment: 2,
    adjust: () => {
      dateOffsetYears += 1;
    },
  },
  {
    section: "date",
    segment: 1,
    adjust: () => {
      dateOffsetMonths += 1;
    },
  },
  {
    section: "date",
    segment: 0,
    adjust: () => {
      dateOffsetDays += 1;
    },
  },
];

function getAlertText(key) {
  const message = lcdLanguage === "en"
    ? englishAlertsByKey.get(key)
    : alertTranslations[key];
  if (!message) {
    throw new Error(`Tradução de alerta não encontrada: ${key}`);
  }
  return message;
}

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

async function loadSpriteFont(display) {
  const image = new Image();
  image.src = new URL("../sprite-textos.png?v=2", import.meta.url);
  if (!image.complete) {
    try {
      await new Promise((resolve, reject) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", reject, { once: true });
      });
    } catch (error) {
      throw new Error("Não foi possível carregar sprite-textos.png para o LCD.", {
        cause: error,
      });
    }
  }
  if (image.naturalWidth === 0) {
    const error = new Error("Imagem do atlas de glifos vazia.");
    throw new Error("Não foi possível carregar sprite-textos.png para o LCD.", {
      cause: error,
    });
  }

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Não foi possível criar a máscara da fonte em sprite.");
  }

  context.drawImage(image, 0, 0);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];
    const isGlyphPixel = red > 100
      && green > 25
      && green < 160
      && red > green * 1.3
      && green > blue * 1.3;
    pixels[index] = 255;
    pixels[index + 1] = 255;
    pixels[index + 2] = 255;
    pixels[index + 3] = isGlyphPixel ? 255 : 0;
  }

  function clearPixel(x, y) {
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
      return;
    }
    pixels[(y * canvas.width + x) * 4 + 3] = 0;
  }

  spriteRows.forEach((rowY) => {
    spriteColumns.forEach((columnX) => {
      for (let offset = 0; offset < 3; offset += 1) {
        for (let x = columnX; x <= columnX + spriteCellWidth; x += 1) {
          clearPixel(x, rowY + offset);
          clearPixel(x, rowY + 98 + offset);
        }
        for (let y = rowY; y <= rowY + 100; y += 1) {
          clearPixel(columnX + offset, y);
          clearPixel(columnX + spriteCellWidth - 2 + offset, y);
        }
      }
    });
  });

  function hasMaskPixel(x, y) {
    return pixels[(y * canvas.width + x) * 4 + 3] !== 0;
  }

  function getBoundsInRegion({ left, top, right, bottom }) {
    let minX = right;
    let minY = bottom;
    let maxX = left;
    let maxY = top;

    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        if (hasMaskPixel(x, y)) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (minX > maxX || minY > maxY) {
      return undefined;
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    };
  }

  function getBounds(row, column, topOnly = false) {
    const rowY = spriteRows[row];
    const columnX = spriteColumns[column];
    return getBoundsInRegion({
      left: columnX + 4,
      top: rowY + 4,
      right: columnX + spriteCellWidth - 3,
      bottom: topOnly ? rowY + 33 : rowY + 97,
    });
  }

  function createMaskDataUrl(bounds) {
    if (!bounds) {
      throw new Error("Não foi possível localizar um ícone em sprite-textos.png.");
    }
    const iconCanvas = document.createElement("canvas");
    iconCanvas.width = bounds.width;
    iconCanvas.height = bounds.height;
    const iconContext = iconCanvas.getContext("2d");
    if (!iconContext) {
      throw new Error("Não foi possível criar a máscara de um ícone do LCD.");
    }
    const iconData = iconContext.createImageData(bounds.width, bounds.height);
    for (let y = 0; y < bounds.height; y += 1) {
      for (let x = 0; x < bounds.width; x += 1) {
        if (hasMaskPixel(bounds.x + x, bounds.y + y)) {
          const offset = (y * bounds.width + x) * 4;
          iconData.data[offset] = 255;
          iconData.data[offset + 1] = 255;
          iconData.data[offset + 2] = 255;
          iconData.data[offset + 3] = 255;
        }
      }
    }
    iconContext.putImageData(iconData, 0, 0);
    return iconCanvas.toDataURL("image/png");
  }

  function copyGlyph(source, destinationX, destinationY) {
    for (let y = 0; y < source.height; y += 1) {
      for (let x = 0; x < source.width; x += 1) {
        if (hasMaskPixel(source.x + x, source.y + y)) {
          const offset = ((destinationY + y) * canvas.width + destinationX + x) * 4;
          pixels[offset] = 255;
          pixels[offset + 1] = 255;
          pixels[offset + 2] = 255;
          pixels[offset + 3] = 255;
        }
      }
    }
  }

  // Build uppercase circumflex/tilde forms missing from the supplied atlas.
  for (const { character, base, accent, column } of spriteUppercaseAccents) {
    const baseCell = spriteGlyphCells.get(base);
    const accentCell = spriteGlyphCells.get(accent);
    if (!baseCell || !accentCell) {
      throw new Error(`Não foi possível mapear o acento de ${character} no sprite.`);
    }
    const baseBounds = getBounds(baseCell.row, baseCell.column);
    const accentBounds = getBounds(accentCell.row, accentCell.column, true);
    if (!baseBounds || !accentBounds) {
      throw new Error(`Glifo base ou acento ausente no sprite: ${character}.`);
    }
    const targetX = spriteColumns[column];
    const targetY = spriteRows[2];
    copyGlyph(
      baseBounds,
      targetX + Math.floor((spriteCellWidth - baseBounds.width) / 2),
      targetY + 25,
    );
    copyGlyph(
      accentBounds,
      targetX + Math.floor((spriteCellWidth - accentBounds.width) / 2),
      targetY + 6,
    );
    spriteGlyphCells.set(character, { row: 2, column });
  }

  context.putImageData(imageData, 0, 0);
  display.style.setProperty(
    "--lcd-sprite-atlas",
    `url("${canvas.toDataURL("image/png")}")`,
  );
  display.style.setProperty(
    "--lcd-sprite-size",
    `${(canvas.width * spriteScaleX) / spriteBaseFontSize}em ${(canvas.height * spriteScaleY) / spriteBaseFontSize}em`,
  );

  const glyphs = new Map();
  for (const [character, cell] of spriteGlyphCells) {
    const bounds = getBounds(cell.row, cell.column);
    if (!bounds) {
      throw new Error(`Glifo "${character}" sem desenho em sprite-textos.png.`);
    }
    glyphs.set(character, { ...bounds, rowY: spriteRows[cell.row] });
  }

  const cdPlayingBounds = getBoundsInRegion({
    left: 1040,
    top: 1060,
    right: 1310,
    bottom: 1220,
  });
  const cdPausedBounds = getBoundsInRegion({
    left: 1360,
    top: 1060,
    right: 1600,
    bottom: 1220,
  });
  const doorLeftBounds = getBoundsInRegion({
    left: 136,
    top: 990,
    right: 399,
    bottom: 1260,
  });
  const doorRightBounds = getBoundsInRegion({
    left: 430,
    top: 990,
    right: 694,
    bottom: 1260,
  });
  if (!cdPlayingBounds || !cdPausedBounds) {
    throw new Error("Não foi possível localizar os dois sprites de CD em sprite-textos.png.");
  }
  if (!doorLeftBounds || !doorRightBounds) {
    throw new Error("Não foi possível localizar os sprites das portas em sprite-textos.png.");
  }

  // These atlas bounds exclude the cell borders around the car and CD frames.
  const icons = {
    radar: createMaskDataUrl(getBounds(5, 10)),
    fuel: createMaskDataUrl(getBounds(5, 12)),
    cdPlaying: createMaskDataUrl(cdPlayingBounds),
    cdPaused: createMaskDataUrl(cdPausedBounds),
    car: createMaskDataUrl(
      getBoundsInRegion({ left: 724, top: 988, right: 1008, bottom: 1430 }),
    ),
    doorLeft: createMaskDataUrl(doorLeftBounds),
    doorRight: createMaskDataUrl(doorRightBounds),
  };
  return {
    glyphs,
    icons,
    doorBounds: {
      doorLeft: { width: doorLeftBounds.width, height: doorLeftBounds.height },
      doorRight: { width: doorRightBounds.width, height: doorRightBounds.height },
    },
    cdDiscBounds: {
      width: Math.max(cdPlayingBounds.width, cdPausedBounds.width),
      height: Math.max(cdPlayingBounds.height, cdPausedBounds.height),
    },
  };
}

function assertSpriteTextSupported(strings) {
  for (const text of strings) {
    for (const character of text.normalize("NFC")) {
      if (character !== " " && !spriteGlyphs.has(character)) {
        throw new Error(`O sprite não contém o caractere necessário ao LCD: "${character}".`);
      }
    }
  }
}

function renderSpriteText(container, text) {
  const normalizedText = String(text).normalize("NFC");
  if (container.dataset.spriteText === normalizedText) {
    return;
  }

  const glyphElements = [];
  for (const character of normalizedText) {
    const glyphElement = document.createElement("span");
    glyphElement.setAttribute("aria-hidden", "true");
    if (character === " ") {
      glyphElement.className = "lcd-sprite-space";
      glyphElement.style.width = "0.3em";
    } else {
      const glyph = spriteGlyphs.get(character);
      if (!glyph) {
        throw new Error(`O sprite não contém o caractere necessário ao LCD: "${character}".`);
      }
      glyphElement.className = "lcd-sprite-glyph";
      glyphElement.style.width =
        `${(glyph.width * spriteScaleX + spriteLetterGap) / spriteBaseFontSize}em`;
      glyphElement.style.setProperty(
        "--sprite-mask-x",
        `${(-glyph.x * spriteScaleX) / spriteBaseFontSize}em`,
      );
      glyphElement.style.setProperty(
        "--sprite-mask-y",
        `${(-glyph.rowY * spriteScaleY) / spriteBaseFontSize}em`,
      );
    }
    glyphElements.push(glyphElement);
  }

  container.replaceChildren(...glyphElements);
  container.setAttribute("aria-label", String(text));
  container.dataset.spriteText = normalizedText;
}

function renderSegments(container, value, separator, selectedSegment) {
  container.replaceChildren();
  delete container.dataset.spriteText;
  container.setAttribute("aria-label", value);
  value.split(separator).forEach((segment, index) => {
    if (index > 0) {
      const separatorElement = document.createElement("span");
      separatorElement.className = "date-separator";
      separatorElement.setAttribute("aria-hidden", "true");
      renderSpriteText(separatorElement, separator);
      container.append(separatorElement);
    }
    const segmentElement = document.createElement("span");
    segmentElement.classList.toggle("is-editing", index === selectedSegment);
    renderSpriteText(segmentElement, segment);
    container.append(segmentElement);
  });
}

function renderSettingValue(setting) {
  if (!setting.segmentSeparator) {
    settingsValue.classList.add("is-editing");
    renderSpriteText(settingsValue, setting.value());
    return;
  }

  settingsValue.classList.remove("is-editing");
  renderSegments(
    settingsValue,
    setting.value(),
    setting.segmentSeparator,
    setting.editingSegment,
  );
}

function renderRadioMemoryMenu(isVisible) {
  radioElements.memoryMenu.hidden = !isVisible;
  if (!isVisible) {
    return;
  }

  const frequencies = radioPresetFrequencies[radioBand];
  if (!frequencies) {
    throw new Error(`Banda de rádio desconhecida: ${radioBand}`);
  }

  radioElements.memoryMenu.setAttribute(
    "aria-label",
    `${t("memoriesPage")} ${currentRadioBandLabel()}`,
  );
  const selectedIndex = radioMemory ? Number(radioMemory) - 1 : -1;
  const options = [];
  for (let index = 0; index < radioMemoryCount; index += 1) {
    const frequency = frequencies[index];
    if (frequency === undefined) {
      throw new Error(`Frequência ausente na memória M${index + 1}.`);
    }

    const value = radioBand === "fm" ? frequency.toFixed(2) : String(frequency);
    const unit = radioBand === "fm" ? "MHz" : "kHz";
    const option = document.createElement("div");
    option.className = "radio-memory-option";
    option.setAttribute("role", "listitem");
    option.setAttribute("aria-label", t("stationMemoryLabel", {
      memory: index + 1,
      frequency: value,
      unit,
    }));
    option.style.gridColumn = String(index < 3 ? 1 : 2);
    option.style.gridRow = String((index % 3) + 1);
    if (index === selectedIndex) {
      option.setAttribute("aria-current", "true");
    }

    const number = document.createElement("span");
    number.className = "radio-memory-number";
    renderSpriteText(number, String(index + 1));

    const frequencyText = document.createElement("span");
    frequencyText.className = "radio-memory-frequency";
    renderSpriteText(frequencyText, `${value}${unit}`);
    option.append(number, frequencyText);
    options.push(option);
  }
  radioElements.memoryMenu.replaceChildren(...options);
}

function formatAudioSettingValue(setting) {
  const value = audioValues[setting.key];
  if (setting.type === "toggle") {
    return value ? "ON" : "OFF";
  }
  if (setting.key === "fader") {
    return value > 0 ? `F${value}` : value < 0 ? `R${Math.abs(value)}` : "0";
  }
  if (setting.key === "balance") {
    return value > 0 ? `R${value}` : value < 0 ? `L${Math.abs(value)}` : "0";
  }
  return setting.key === "avc" || value <= 0 ? String(value) : `+${value}`;
}

function renderAudioMenu(isVisible) {
  audioMenuElements.display.hidden = !isVisible;
  if (!isVisible) {
    return;
  }

  const setting = audioSettings[audioMenuIndex];
  const value = audioValues[setting.key];
  const valueText = formatAudioSettingValue(setting);
  renderSpriteText(audioMenuElements.label, setting.displayLabel);
  audioMenuElements.display.setAttribute(
    "aria-label",
    `${setting.label}: ${valueText}`,
  );
  audioMenuElements.minus.hidden = setting.type === "toggle";
  audioMenuElements.bar.hidden = setting.type === "toggle";
  audioMenuElements.plus.hidden = setting.type === "toggle";
  renderSpriteText(audioMenuElements.minus, "-");
  renderSpriteText(audioMenuElements.plus, "+");
  renderSpriteText(audioMenuElements.value, valueText);
  if (setting.type === "toggle") {
    return;
  }

  const progress = ((value - setting.min) / (setting.max - setting.min)) * 100;
  if (setting.min < 0 && setting.max > 0) {
    const center = ((0 - setting.min) / (setting.max - setting.min)) * 100;
    audioMenuElements.fill.style.left = `${Math.min(center, progress)}%`;
    audioMenuElements.fill.style.width = `${Math.abs(center - progress)}%`;
  } else {
    audioMenuElements.fill.style.left = "0%";
    audioMenuElements.fill.style.width = `${progress}%`;
  }
  audioMenuElements.markerTop.style.left = `${progress}%`;
  audioMenuElements.markerBottom.style.left = `${progress}%`;
}

function adjustAudioSetting(direction) {
  if (!audioMenuActive) {
    return;
  }

  const setting = audioSettings[audioMenuIndex];
  if (setting.type === "toggle") {
    audioValues[setting.key] = !audioValues[setting.key];
  } else {
    audioValues[setting.key] = Math.max(
      setting.min,
      Math.min(setting.max, audioValues[setting.key] + direction),
    );
  }
  syncRadioControls();
  render();
}

function advanceAudioMenu() {
  if (mediaSource === "" || settingsMode || clockEditingMode) {
    return;
  }

  if (audioMenuActive && audioMenuIndex === audioSettings.length - 1) {
    closeAudioMenu();
  } else {
    closeRadioMemoryMenu();
    volumeOverlayActive = false;
    window.clearTimeout(volumeOverlayTimer);
    volumeOverlayTimer = undefined;
    audioMenuIndex = audioMenuActive ? audioMenuIndex + 1 : 0;
    audioMenuActive = true;
  }
  syncRadioControls();
  render();
}

function render() {
  if (settingsMode || clockEditingMode) {
    closeRadioMemoryMenu();
    closeAudioMenu();
  }

  const value = currentValues();
  const selectedSetting = settings[selectedSettingIndex];
  const selectedClockField = clockEditingFields[clockFieldIndex];
  const selectedPage = clockEditingMode ? pages[0] : pages[page];
  const languageText = lcdTranslations[lcdLanguage];
  const isVolumeDisplayed = volumeOverlayActive && !settingsMode && !clockEditingMode;
  const isRadioDisplayed = radioActive && !settingsMode && !clockEditingMode;
  const isCdDisplayed = cdActive && !settingsMode && !clockEditingMode;
  const isAudioMenuDisplayed = audioMenuActive
    && mediaSource !== ""
    && !settingsMode
    && !clockEditingMode
    && !isVolumeDisplayed;
  const isRadioMemoryMenuDisplayed = radioMemoryMenuActive
    && isRadioDisplayed
    && !isVolumeDisplayed;
  const reading = clockEditingMode
    ? formatDate()
    : uncalibratedFields.has(selectedPage.calibrationField)
      ? selectedPage.calibratingValue(value)
    : selectedPage.value(value);
  const showRouteIcon = !clockEditingMode
    && selectedPage.readingIcon === "route";
  const showFuelIcon = !clockEditingMode
    && selectedPage.readingIcon === "fuel";

  readingElements.value.classList.remove("is-editing");
  if (clockEditingMode) {
    const selectedDateSegment = selectedClockField.section === "date"
      ? selectedClockField.segment
      : -1;
    renderSegments(
      readingElements.value,
      reading,
      "-",
      clockEditingMode ? selectedDateSegment : -1,
    );
  } else if (!clockEditingMode && page === 0) {
    renderSegments(readingElements.value, reading, "-", -1);
  } else {
    renderSpriteText(readingElements.value, reading);
  }
  readingElements.routeIcon.toggleAttribute("hidden", !showRouteIcon);
  readingElements.chevronBefore.toggleAttribute("hidden", !showRouteIcon);
  readingElements.chevronAfter.toggleAttribute("hidden", !showFuelIcon);
  readingElements.fuelIcon.toggleAttribute("hidden", !showFuelIcon);
  lcd.classList.toggle("is-clock-editing", clockEditingMode);
  lcd.classList.toggle("is-settings-menu", settingsMode && !clockEditingMode);
  lcd.classList.toggle("is-radio-active", isRadioDisplayed);
  lcd.classList.toggle("is-cd-active", isCdDisplayed);
  radioElements.line.hidden = !isRadioDisplayed;
  setRadioIndicatorVisibility(radioElements.memory, Boolean(radioMemory));
  const rdsText = currentRadioRdsText();
  setRadioIndicatorVisibility(radioElements.rdsDisplay, rdsText !== "");
  setRadioIndicatorVisibility(radioElements.taDisplay, radioTaActive);
  setRadioIndicatorVisibility(radioElements.loudnessDisplay, audioValues.loudness);
  renderRadioMemoryMenu(isRadioMemoryMenuDisplayed);
  cdElements.display.hidden = !isCdDisplayed || isVolumeDisplayed || isAudioMenuDisplayed;
  cdElements.display.setAttribute(
    "aria-label",
    t("cdAria", {
      state: t(cdPlaying ? "cdPlaying" : "cdPaused"),
      time: formatCdElapsedTime(),
      track: String(cdTrackNumber).padStart(2, "0"),
    }),
  );
  syncCdDiscAnimation();
  cdElements.trackDisplay.setAttribute(
    "aria-label",
    t("trackAria", { track: String(cdTrackNumber).padStart(2, "0") }),
  );
  renderSpriteText(cdElements.trackDisplay, `T.${String(cdTrackNumber).padStart(2, "0")}`);
  multimediaElements.volumeDisplay.hidden = !isVolumeDisplayed;
  multimediaElements.volumeBar.setAttribute("aria-valuenow", String(volumeLevel));
  multimediaElements.volumeFill.style.width =
    `${(volumeLevel / maxVolumeLevel) * 100}%`;
  multimediaElements.volumePointer.style.left =
    `${(volumeLevel / maxVolumeLevel) * 100}%`;
  renderSpriteText(multimediaElements.volumeLabel, "Vol");
  renderSpriteText(multimediaElements.volumeValue, String(volumeLevel));
  renderAudioMenu(isAudioMenuDisplayed);
  if (isRadioDisplayed) {
    renderSpriteText(
      radioElements.band,
      currentRadioBandLabel(),
    );
    if (radioMemory) {
      renderSpriteText(radioElements.memory, `M${radioMemory}`);
    }
    if (rdsText !== "") {
      renderSpriteText(radioElements.rdsDisplay, rdsText);
    }
    if (radioTaActive) {
      renderSpriteText(radioElements.taDisplay, "TA");
    }
    if (audioValues.loudness) {
      renderSpriteText(radioElements.loudnessDisplay, "LOUD");
    }
  }
  pageLabel.hidden = settingsMode || isCdDisplayed || isVolumeDisplayed || isAudioMenuDisplayed;
  clock.hidden = (settingsMode && !clockEditingMode) || isVolumeDisplayed || isAudioMenuDisplayed;
  settingsDisplay.hidden = !settingsMode || clockEditingMode;
  temperatureDisplay.hidden = clockEditingMode;
  if (settingsMode && !clockEditingMode) {
    renderSpriteText(
      settingsLabel,
      `${languageText.settings[selectedSetting.labelKey]} :`,
    );
    renderSettingValue(selectedSetting);
  } else if (!settingsMode) {
    renderSpriteText(
      pageLabel,
      isRadioDisplayed
        ? currentRadioFrequency()
        : languageText.pages[selectedPage.labelKey],
    );
  }
  const formattedTemperature = formatLcdTemperature(value.temperature);
  renderSpriteText(temperatureDisplay, formattedTemperature);
  temperatureDisplay.setAttribute(
    "aria-label",
    `${t("temperature")}: ${formattedTemperature}`,
  );
  document.querySelectorAll(".page-tab").forEach((tab, index) => {
    tab.setAttribute("aria-pressed", String(index === page));
  });

  document.querySelector("#page-indicator").textContent = clockEditingMode
        ? t("editingClock", { current: clockFieldIndex + 1, total: clockEditingFields.length })
    : settingsMode
          ? t("editingPage", { current: selectedSettingIndex + 1, total: settings.length })
      : isVolumeDisplayed
          ? t("volumePage", { volume: volumeLevel })
      : isAudioMenuDisplayed
          ? t("audioPage", { label: audioSettings[audioMenuIndex].label })
      : isRadioMemoryMenuDisplayed
          ? t("memoriesPage")
      : isRadioDisplayed
          ? t("radioPage", { current: page + 1, total: pages.length })
        : isCdDisplayed
          ? t("cdPage", {
            state: cdPlaying ? t("cdPlaying") : t("cdPaused"),
            current: page + 1,
            total: pages.length,
          })
            : t("screenPage", { current: page + 1, total: pages.length });
  settingsHelp.textContent = settingsMode
    ? clockEditingMode
          ? t("settingsPageHelp")
          : t("settingsMenuHelp")
    : isVolumeDisplayed
          ? t("volumeHelp", { volume: volumeLevel, maximum: maxVolumeLevel })
    : isAudioMenuDisplayed
          ? t("audioHelp")
    : isRadioMemoryMenuDisplayed
          ? t("memoriesHelp")
    : isRadioDisplayed
          ? t("radioHelp")
      : isCdDisplayed
        ? cdPlaying
          ? t("cdPlayingHelp")
          : t("cdPausedHelp")
        : uncalibratedFields.size > 0
          ? t("noTripData")
          : "";
  settingsHelp.hidden = settingsHelp.textContent === "";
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
    ? `--- ${speedUnit}`
    : formatSpeed(value.averageSpeed);
  outputs.currentSpeed.textContent = formatSpeed(value.currentSpeed);
  outputs.temperature.textContent = formatTemperature(value.temperature);
  updateClock();
  saveSimulatorSettings();
}

function updateClock() {
  const { hours, minutes, period } = formatTimeParts();
  renderSpriteText(clockHours, hours);
  renderSpriteText(clockMinutes, minutes);
  renderSpriteText(clockPeriod, period);
  clockPeriod.hidden = !period;
  clockHours.classList.toggle(
    "is-editing",
    clockEditingMode && clockEditingFields[clockFieldIndex].section === "time"
      && clockEditingFields[clockFieldIndex].segment === 0,
  );
  clockMinutes.classList.toggle(
    "is-editing",
    clockEditingMode && clockEditingFields[clockFieldIndex].section === "time"
      && clockEditingFields[clockFieldIndex].segment === 1,
  );
  clock.setAttribute("aria-label", formatTime());
  renderSpriteText(cdElements.time, formatCdElapsedTime());
  cdElements.time.setAttribute(
    "aria-label",
    t("trackTime", { time: formatCdElapsedTime() }),
  );
  clockSeparator.classList.toggle(
    "is-off",
    !clockEditingMode && Math.floor(Date.now() / 1000) % 2 === 1,
  );
}

function navigateSettings() {
  if (!settingsMode) {
    return;
  }
  if (clockEditingMode) {
    if (clockFieldIndex === clockEditingFields.length - 1) {
      clockEditingMode = false;
      settingsMode = false;
      page = 0;
    } else {
      clockFieldIndex += 1;
    }
    render();
    return;
  }
  if (selectedSettingIndex === settings.length - 1) {
    clockEditingMode = true;
    clockFieldIndex = 0;
    render();
    return;
  }
  if (selectedSettingIndex < settings.length - 1) {
    selectedSettingIndex += 1;
    render();
  }
}

function bindLongPress(button, onLongPress, onShortPress, holdDuration = 4000) {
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
    }, holdDuration);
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
      clockEditingMode = false;
      selectedSettingIndex = 0;
      render();
    }
  },
  navigateSettings,
  3000,
);

document.querySelector("#settings-adjust").addEventListener("click", () => {
  if (settingsMode) {
    if (clockEditingMode) {
      clockEditingFields[clockFieldIndex].adjust();
    } else {
      settings[selectedSettingIndex].adjust();
    }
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
    clockEditingMode = false;
    render();
  },
);

document.querySelectorAll(".page-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    page = Number(tab.dataset.pageTab);
    settingsMode = false;
    clockEditingMode = false;
    render();
  });
});

Object.entries(fields).forEach(([name, input]) => {
  input.addEventListener("input", () => {
    uncalibratedFields.delete(name);
    render();
  });
});

radioElements.toggle.addEventListener("click", () => {
  if (mediaSource === "") {
    selectMediaSource(cdEjected ? "radio" : lastMediaSource);
  } else {
    turnOffMultimedia();
  }
});

radioElements.rdsToggle.addEventListener("click", () => {
  radioRdsMode = radioRdsMode === "off"
    ? "rds"
    : radioRdsMode === "rds"
      ? "parenthesized"
      : "off";
  syncRadioControls();
  render();
});

radioElements.taToggle.addEventListener("click", () => {
  radioTaActive = !radioTaActive;
  syncRadioControls();
  render();
});

radioElements.manualTuneToggle.addEventListener("click", () => {
  cancelRadioSeek();
  radioManualTuneActive = !radioManualTuneActive;
  syncRadioControls();
  render();
});

function selectRadioMode(band, bank) {
  cancelRadioSeek();
  const bandPresets = radioPresetFrequencies[band];
  if (!bandPresets) {
    throw new Error(`Banda de rádio desconhecida: ${band}`);
  }
  if (
    !Number.isInteger(bank)
    || bank < 1
    || bank > (band === "fm" ? 2 : 1)
  ) {
    throw new Error(`Banco FM inválido: ${bank}`);
  }

  radioBand = band;
  radioBank = bank;
  const presetIndex = radioMemory ? Number(radioMemory) - 1 : 0;
  radioFrequency = bandPresets[presetIndex];
  if (radioFrequency === undefined) {
    throw new Error(`Memória de rádio inválida: M${radioMemory}`);
  }
  syncRadioControls();
  render();
}

function cycleRadioBand() {
  if (radioBand === "fm" && radioBank === 1) {
    selectRadioMode("fm", 2);
  } else if (radioBand === "fm") {
    selectRadioMode("am", 1);
  } else {
    selectRadioMode("fm", 1);
  }
}

radioElements.bankNext.addEventListener("click", cycleRadioBand);

radioElements.memoryPresets.forEach((button) => {
  button.addEventListener("click", () => {
    cancelRadioSeek();
    const memory = Number(button.dataset.radioMemory);
    if (!Number.isInteger(memory) || memory < 1 || memory > radioMemoryCount) {
      throw new Error(`Memória de rádio inválida: ${button.dataset.radioMemory}`);
    }
    radioMemory = String(memory);
    radioFrequency = radioPresetFrequencies[radioBand][memory - 1];
    closeRadioMemoryMenu();
    syncRadioControls();
    render();
  });
});

function cancelRadioSeek() {
  if (radioSeekTimer !== undefined) {
    window.clearTimeout(radioSeekTimer);
    radioSeekTimer = undefined;
  }
}

function stepRadioFrequency(direction) {
  const tuning = manualRadioTuning[radioBand];
  if (!tuning) {
    throw new Error(`Sintonia indisponível para ${radioBand}.`);
  }

  const precision = radioBand === "fm" ? 1 : 0;
  const nextFrequency = Number(
    (radioFrequency + tuning.step * direction).toFixed(precision),
  );
  return nextFrequency > tuning.max
    ? tuning.min
    : nextFrequency < tuning.min
      ? tuning.max
      : nextFrequency;
}

function seekRadioFrequency(direction) {
  cancelRadioSeek();
  const availableFrequencies = [...radioPresetFrequencies[radioBand]]
    .sort((first, second) => first - second);
  if (availableFrequencies.length === 0) {
    throw new Error(`Não há estações cadastradas para ${currentRadioBandLabel()}.`);
  }

  const stationFrequency = direction > 0
    ? availableFrequencies.find((frequency) => frequency > radioFrequency)
      ?? availableFrequencies[0]
    : [...availableFrequencies].reverse()
      .find((frequency) => frequency < radioFrequency)
      ?? availableFrequencies[availableFrequencies.length - 1];

  const tuning = manualRadioTuning[radioBand];
  if (!tuning) {
    throw new Error(`Sintonia indisponível para ${radioBand}.`);
  }
  const frequenciesPerBand =
    Math.round((tuning.max - tuning.min) / tuning.step) + 1;
  let stepsRemaining = Math.round(
    (direction > 0
      ? stationFrequency - radioFrequency
      : radioFrequency - stationFrequency) / tuning.step,
  );
  if (stepsRemaining <= 0) {
    stepsRemaining += frequenciesPerBand;
  }

  const searchBand = radioBand;
  radioMemory = "";
  closeRadioMemoryMenu();

  function advanceSearch() {
    if (!radioActive || radioBand !== searchBand || radioManualTuneActive) {
      radioSeekTimer = undefined;
      return;
    }

    radioFrequency = stepRadioFrequency(direction);
    stepsRemaining -= 1;
    if (stepsRemaining === 0) {
      radioFrequency = stationFrequency;
    }
    syncRadioControls();
    render();

    if (stepsRemaining > 0) {
      radioSeekTimer = window.setTimeout(
        advanceSearch,
        radioSeekStepDurationMs,
      );
    } else {
      radioSeekTimer = undefined;
    }
  }

  advanceSearch();
}

function tuneRadioFrequency(direction) {
  cancelRadioSeek();
  radioFrequency = stepRadioFrequency(direction);
  radioMemory = "";
  syncRadioControls();
  render();
}

function seekMedia(direction) {
  if (mediaSource === "cd" && cdActive) {
    const nextTrack = Math.max(1, Math.min(99, cdTrackNumber + direction));
    if (nextTrack === cdTrackNumber) {
      return;
    }
    cdTrackNumber = nextTrack;
    cdElapsedSeconds = 0;
    cdPlaybackStartedAt = cdPlaying ? Date.now() : 0;
    syncRadioControls();
    render();
    return;
  }

  if (radioActive) {
    if (radioManualTuneActive) {
      tuneRadioFrequency(direction);
    } else {
      seekRadioFrequency(direction);
    }
  }
}

radioElements.frequencyDown.addEventListener("click", () => {
  seekMedia(-1);
});

radioElements.frequencyUp.addEventListener("click", () => {
  seekMedia(1);
});

function selectRadioMemoryFromWheel(direction) {
  cancelRadioSeek();
  const currentIndex = radioMemory
    ? Number(radioMemory) - 1
    : direction > 0 ? -1 : 0;
  const nextIndex = (currentIndex + direction + radioMemoryCount) % radioMemoryCount;
  activateRadioFromMemoryWheel();
  radioMemory = String(nextIndex + 1);
  radioFrequency = radioPresetFrequencies[radioBand][nextIndex];
  syncRadioControls();
  syncMultimediaControls();
  openRadioMemoryMenu();
  render();
}

function activateRadioFromMemoryWheel() {
  mediaSource = "radio";
  volumeOverlayActive = false;
  window.clearTimeout(volumeOverlayTimer);
  volumeOverlayTimer = undefined;
  radioActive = true;
  pauseCdPlayback();
  cdActive = false;
}

multimediaElements.memoryUp.addEventListener("click", () => {
  if (!radioActive) {
    return;
  }
  selectRadioMemoryFromWheel(-1);
});

multimediaElements.memoryDown.addEventListener("click", () => {
  if (!radioActive) {
    return;
  }
  selectRadioMemoryFromWheel(1);
});

radioElements.tuneUp.addEventListener("click", () => {
  if (audioMenuActive) {
    adjustAudioSetting(1);
  } else {
    seekMedia(1);
  }
});

radioElements.tuneDown.addEventListener("click", () => {
  if (audioMenuActive) {
    adjustAudioSetting(-1);
  } else {
    seekMedia(-1);
  }
});

radioElements.audioMenuButton.addEventListener("click", advanceAudioMenu);

function toggleMediaSource() {
  if (mediaSource === "") {
    selectMediaSource("radio");
    return;
  }
  if (cdEjected && mediaSource === "radio") {
    return;
  }
  selectMediaSource(mediaSource === "radio" ? "cd" : "radio");
}

multimediaElements.source.addEventListener("click", toggleMediaSource);
radioElements.sourceButton.addEventListener("click", toggleMediaSource);
radioElements.ejectButton.addEventListener("click", toggleCdEject);

multimediaElements.volumeUp.addEventListener("click", () => {
  adjustVolume(1);
});

multimediaElements.volumeDown.addEventListener("click", () => {
  adjustVolume(-1);
});

multimediaElements.seekDown.addEventListener("click", () => {
  seekMedia(-1);
});

multimediaElements.seekUp.addEventListener("click", () => {
  seekMedia(1);
});

radioElements.volumeUp.addEventListener("click", () => {
  adjustVolume(1);
});

radioElements.volumeDown.addEventListener("click", () => {
  adjustVolume(-1);
});

const alertToast = document.querySelector("#alert-toast");
const alertMessage = document.querySelector("#alert-message");
const doorOpenVisual = document.querySelector("#door-open-visual");
const alertStatus = document.querySelector("#alert-status");
const startAlertsButton = document.querySelector("#start-alerts");
const showDoorAlertButton = document.querySelector("#show-door-alert");
const stopAlertsButton = document.querySelector("#stop-alerts");
const doorControls = [...document.querySelectorAll(".door-toggle")];
const pixCodeElement = document.querySelector("#pix-code");
const copyPixButton = document.querySelector("#copy-pix-code");
const pixCopyStatus = document.querySelector("#pix-copy-status");
const supportBanner = document.querySelector("#support-banner");
const closeSupportBannerButton = document.querySelector("#close-support-banner");
const showSupportBannerButton = document.querySelector("#show-support-banner");
if (!supportBanner || !closeSupportBannerButton || !showSupportBannerButton) {
  throw new Error("Os controles do banner de apoio estão incompletos.");
}
const doorLabels = {
  "front-left": "frontLeft",
  "front-right": "frontRight",
  "rear-left": "rearLeft",
  "rear-right": "rearRight",
};
const doorSpriteByPosition = {
  "front-left": "doorLeft",
  "front-right": "doorRight",
  "rear-left": "doorLeft",
  "rear-right": "doorRight",
};
const doorPositions = Object.keys(doorLabels);

function getOpenDoors() {
  return doorControls
    .filter((control) => control.getAttribute("aria-pressed") === "true")
    .map((control) => {
      const position = control.dataset.door;
      if (!doorPositions.includes(position)) {
        throw new Error(`Posição de porta desconhecida: ${position}`);
      }
      return position;
    });
}

function createDoorSprite(openDoors) {
  const car = document.createElement("span");
  car.className = "door-open-car sprite-icon-mask";
  car.setAttribute("aria-hidden", "true");
  car.style.setProperty("--sprite-icon-mask", `url("${spriteIcons.car}")`);

  const doors = openDoors.map((position) => {
    const door = document.createElement("span");
    door.className = `door-open-door door-open-${position} sprite-icon-mask`;
    door.setAttribute("aria-hidden", "true");
    const spriteKey = doorSpriteByPosition[position];
    const sprite = spriteIcons[spriteKey];
    const bounds = doorBounds[spriteKey];
    if (!sprite || !bounds) {
      throw new Error(`Sprite de porta não carregado: ${position}`);
    }
    door.style.setProperty("--sprite-icon-mask", `url("${sprite}")`);
    door.style.width = `${bounds.width}px`;
    door.style.height = `${bounds.height}px`;
    return door;
  });
  doorOpenVisual.replaceChildren(car, ...doors);
}

function updateDoorVisual() {
  const openDoors = getOpenDoors();
  if (openDoors.length > 0) {
    createDoorSprite(openDoors);
  }

  doorOpenVisual.setAttribute("aria-label", openDoors.length === 0
    ? t("doorVisualNone")
    : `${t("doorVisualSome", { doors: openDoors.length })} ${openDoors
      .map((position) => t(doorLabels[position]))
      .join(", ")}.`);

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
    control.querySelector(".door-toggle-state").textContent = t(isOpen ? "doorOpen" : "doorClosed");
    updateDoorVisual();
    saveSimulatorSettings();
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
  renderSpriteText(alertMessage, message);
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
    finishAlertSequence(t("sequenceComplete"));
    return;
  }

  const alert = alerts[alertIndex];
  alertIndex += 1;
  showAlert(getAlertText(alert.key), alert.key === "0x01");
  alertStatus.textContent =
    t("alertShownCount", { current: alertIndex, total: alerts.length });
  alertTimer = window.setTimeout(showNextAlert, 5000);
}

showDoorAlertButton.addEventListener("click", () => {
  if (getOpenDoors().length === 0) {
    alertStatus.textContent = t("doorOpenNone");
    return;
  }

  if (alertSequenceActive) {
    finishAlertSequence(t("alertSequenceStoppedDoor"));
  }
  window.clearTimeout(doorAlertTimer);
  showAlert(getAlertText("0x01"), true);
  alertStatus.textContent = t("doorAlertShown");
  doorAlertTimer = window.setTimeout(() => {
    doorAlertTimer = undefined;
    currentAlertIsDoorOpen = false;
    alertMessage.hidden = false;
    doorOpenVisual.hidden = true;
    alertToast.hidden = true;
    alertStatus.textContent = t("doorAlertEnded");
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
  finishAlertSequence(t("sequenceStopped"));
});

pixCodeElement.textContent = pixPayload;
copyPixButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(pixPayload);
    pixCopyStatus.textContent = t("pixCopied");
  } catch (error) {
    console.error("Não foi possível copiar o código Pix.", error);
    pixCopyStatus.textContent =
      t("pixCopyUnavailable");
  }
});

closeSupportBannerButton.addEventListener("click", () => {
  supportBanner.hidden = true;
  showSupportBannerButton.setAttribute("aria-expanded", "false");
  showSupportBannerButton.focus();
});

showSupportBannerButton.addEventListener("click", () => {
  supportBanner.hidden = false;
  showSupportBannerButton.setAttribute("aria-expanded", "true");
  closeSupportBannerButton.focus();
});

restoreSimulatorSettings();
document.querySelector("#site-language-picker").addEventListener(
  "site-language-change",
  () => {
    doorControls.forEach((control) => {
      const isOpen = control.getAttribute("aria-pressed") === "true";
      control.querySelector(".door-toggle-state").textContent =
        t(isOpen ? "doorOpen" : "doorClosed");
    });
    updateDoorVisual();
    syncRadioControls();
    syncMultimediaControls();
    render();
    if (!alertSequenceActive && !currentAlertIsDoorOpen) {
      alertStatus.textContent = t("alertsCaveat");
    }
    pixCopyStatus.textContent = "";
  },
);
updateDoorVisual();
syncRadioControls();
syncMultimediaControls();
renderSpriteText(clockSeparator, ":");
renderSpriteText(readingElements.chevronBefore, "»");
renderSpriteText(readingElements.chevronAfter, "»");
updateClock();
window.setInterval(updateClock, 1_000);
window.addEventListener("pagehide", saveSimulatorSettings);
render();
