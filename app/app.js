const STORAGE_KEY = "seguimiento-personal-registros-v1";
const THEME_KEY = "seguimiento-personal-tema-v1";
const SHEETS_URL_KEY = "seguimiento-personal-sheets-url-v1";

const checklistItems = [
  { id: "sleepBefore2330", label: "Dormi antes de 11:30 pm" },
  { id: "wentGym", label: "Fui al gym" },
  { id: "didMobility", label: "Hice postura/movilidad" },
  { id: "attendedClasses", label: "Entre a clases" },
  { id: "workedThesis", label: "Avance tesis" },
  { id: "focusedWork", label: "Trabaje sin distraerme demasiado" },
  { id: "noParty", label: "No sali de fiesta" },
  { id: "noPhoneAbuse", label: "No abuse del celular" },
  { id: "drankWater", label: "Tome agua" },
  { id: "ateWell", label: "Comi relativamente bien" },
];

const metricFields = [
  { id: "sleepHours", label: "Horas de sueño", min: 0, max: 16, step: 0.25 },
  { id: "gymMinutes", label: "Minutos de gym", min: 0, max: 300, step: 1 },
  { id: "mobilityMinutes", label: "Minutos de postura", min: 0, max: 240, step: 1 },
  { id: "thesisMinutes", label: "Minutos de tesis", min: 0, max: 600, step: 1 },
  { id: "phoneHours", label: "Horas de celular", min: 0, max: 24, step: 0.25 },
  { id: "headache", label: "Dolor de cabeza 1-10", min: 1, max: 10, step: 1 },
  { id: "anxiety", label: "Ansiedad 1-10", min: 1, max: 10, step: 1 },
  { id: "energy", label: "Energia 1-10", min: 1, max: 10, step: 1 },
  { id: "mood", label: "Estado de animo 1-10", min: 1, max: 10, step: 1 },
];

const messages = [
  "Hoy no necesitas hacerlo perfecto, solo registrar.",
  "Un dia malo no rompe el sistema.",
  "Tu objetivo es estabilidad, no perfeccion.",
  "Registrar tambien cuenta como cuidar tu futuro.",
  "Lo importante es volver al sistema sin drama.",
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const form = $("#dailyForm");
const checklistContainer = $("#checklistContainer");
const metricsContainer = $("#metricsContainer");
const statusCards = $("#statusCards");
const historyTable = $("#historyTable");
const toast = $("#toast");

let toastTimer = null;

document.addEventListener("DOMContentLoaded", init);

function init() {
  buildChecklist();
  buildMetricFields();
  applySavedTheme();
  setToday();
  bindEvents();
  loadEntryForToday();
  renderAll();
}

function buildChecklist() {
  checklistContainer.innerHTML = checklistItems
    .map(
      (item) => `
        <label class="check-item">
          <input type="checkbox" id="${item.id}" name="${item.id}" />
          <span>${item.label}</span>
        </label>
      `,
    )
    .join("");
}

function buildMetricFields() {
  metricsContainer.innerHTML = metricFields
    .map(
      (field) => `
        <label class="metric-field">
          <span class="field-label">${field.label}</span>
          <input
            id="${field.id}"
            name="${field.id}"
            type="number"
            inputmode="decimal"
            min="${field.min}"
            max="${field.max}"
            step="${field.step}"
            placeholder="0"
          />
        </label>
      `,
    )
    .join("");
}

function bindEvents() {
  form.addEventListener("submit", saveEntry);
  form.addEventListener("input", updateLiveStatus);
  $("#clearForm").addEventListener("click", clearCurrentForm);
  $("#exportCsv").addEventListener("click", exportCsv);
  $("#goSummary").addEventListener("click", () => showView("summaryView"));
  $("#goTodayFromDash").addEventListener("click", () => showView("todayView"));
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#saveSheetUrl").addEventListener("click", saveSheetUrl);
  $("#syncToday").addEventListener("click", syncTodayToSheets);
  $("#toggleSheetConfig").addEventListener("click", toggleSheetConfig);
  $("#disconnectSheet").addEventListener("click", disconnectSheet);

  $$(".tab-button").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.target));
  });
}

function setToday() {
  const today = getTodayKey();
  $("#entryDate").value = today;
  $("#todayDate").textContent = formatDateLong(today);
  $("#humanMessage").textContent = messages[new Date().getDate() % messages.length];
  $("#sheetUrl").value = localStorage.getItem(SHEETS_URL_KEY) || "";
  updateSheetStatus();
}

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLong(dateKey) {
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("es-PE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateShort(dateKey) {
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
  });
}

function readEntries() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function collectFormData() {
  const checklist = Object.fromEntries(
    checklistItems.map((item) => [item.id, $(`#${item.id}`).checked]),
  );
  const metrics = Object.fromEntries(
    metricFields.map((field) => [field.id, parseNumber($(`#${field.id}`).value)]),
  );

  return {
    date: $("#entryDate").value || getTodayKey(),
    checklist,
    metrics,
    comment: $("#comment").value.trim(),
    dailyCompliance: calculateCompliance(checklist),
    savedAt: new Date().toISOString(),
    savedAtLocal: getLocalTimestamp(),
  };
}

function getLocalTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function parseNumber(value) {
  if (value === "" || value === null || Number.isNaN(Number(value))) {
    return 0;
  }
  return Number(value);
}

function calculateCompliance(checklist) {
  const total = checklistItems.length;
  const checked = Object.values(checklist).filter(Boolean).length;
  return total ? Math.round((checked / total) * 100) : 0;
}

async function saveEntry(event) {
  event.preventDefault();
  const entry = collectFormData();
  const entries = readEntries();
  const existingIndex = entries.findIndex((item) => item.date === entry.date);

  if (existingIndex >= 0) {
    entries[existingIndex] = entry;
  } else {
    entries.push(entry);
  }

  writeEntries(sortEntries(entries));
  renderAll();

  if (getSheetUrl()) {
    showToast("Dia guardado localmente. Enviando a Google Sheets...");
    await sendEntryToSheets(entry);
  } else {
    showToast("Dia guardado. La constancia empieza por registrar.");
  }
}

function sortEntries(entries) {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date));
}

function loadEntryForToday() {
  const todayEntry = readEntries().find((entry) => entry.date === getTodayKey());
  if (!todayEntry) {
    updateLiveStatus();
    return;
  }

  checklistItems.forEach((item) => {
    $(`#${item.id}`).checked = Boolean(todayEntry.checklist?.[item.id]);
  });
  metricFields.forEach((field) => {
    const value = todayEntry.metrics?.[field.id];
    $(`#${field.id}`).value = value ? value : "";
  });
  $("#comment").value = todayEntry.comment || "";
  updateLiveStatus();
}

function clearCurrentForm() {
  form.reset();
  $("#entryDate").value = getTodayKey();
  $("#sheetUrl").value = getSheetUrl();
  updateSheetStatus();
  updateLiveStatus();
  showToast("Formulario limpio. Puedes volver a empezar sin perder el historial.");
}

function renderAll() {
  updateLiveStatus();
  renderDashboard();
  renderSummary();
  renderHistory();
}

function updateLiveStatus() {
  const entry = collectFormData();
  const checked = Object.values(entry.checklist).filter(Boolean).length;
  const compliance = entry.dailyCompliance;

  $("#dailyScore").textContent = `${compliance}%`;
  $("#checklistCount").textContent = `${checked}/${checklistItems.length}`;

  const status = getDailyStatus(entry);
  statusCards.innerHTML = status
    .map(
      (item) => `
        <article class="status-card ${item.level}">
          <strong>${item.title}</strong>
          <span>${item.text}</span>
        </article>
      `,
    )
    .join("");
}

function getDailyStatus(entry) {
  const m = entry.metrics;
  return [
    {
      title: m.sleepHours >= 7 ? "Buen sueño" : "Sueño por cuidar",
      text: m.sleepHours >= 7 ? "Llegaste a 7 horas o mas." : "Apunta a 7 horas cuando sea posible.",
      level: m.sleepHours >= 7 ? "good" : "warn",
    },
    {
      title: m.gymMinutes >= 30 || entry.checklist.wentGym ? "Gym cumplido" : "Gym pendiente",
      text:
        m.gymMinutes >= 30 || entry.checklist.wentGym
          ? "Movimiento registrado."
          : "Incluso 20 minutos pueden salvar el dia.",
      level: m.gymMinutes >= 30 || entry.checklist.wentGym ? "good" : "warn",
    },
    {
      title: m.thesisMinutes >= 40 ? "Tesis avanza" : "Tesis baja",
      text: m.thesisMinutes >= 40 ? "Buen avance para construir ritmo." : "Un bloque corto tambien suma.",
      level: m.thesisMinutes >= 40 ? "good" : "warn",
    },
    {
      title: m.phoneHours >= 5 ? "Celular alto" : "Celular controlado",
      text: m.phoneHours >= 5 ? "Alerta: 5 horas o mas." : "Buen margen para sostener foco.",
      level: m.phoneHours >= 5 ? "bad" : "good",
    },
    {
      title: m.headache >= 7 ? "Dolor alto" : "Dolor monitoreado",
      text: m.headache >= 7 ? "Si se repite, conviene revisar descanso, agua y estres." : "Sin alerta fuerte.",
      level: m.headache >= 7 ? "bad" : "good",
    },
    {
      title: m.anxiety >= 7 ? "Ansiedad alta" : "Ansiedad estable",
      text: m.anxiety >= 7 ? "Baja exigencia hoy. Tu objetivo es estabilidad." : "Buen dato para la semana.",
      level: m.anxiety >= 7 ? "bad" : "good",
    },
  ];
}

function getLastSevenDaysEntries() {
  const today = new Date(`${getTodayKey()}T12:00:00`);
  const start = new Date(today);
  start.setDate(today.getDate() - 6);

  return readEntries().filter((entry) => {
    const date = new Date(`${entry.date}T12:00:00`);
    return date >= start && date <= today;
  });
}

function getLastSevenDateKeys() {
  const today = new Date(`${getTodayKey()}T12:00:00`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return toDateKey(date);
  });
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function renderDashboard() {
  const entries = sortEntries(readEntries());
  const weekEntries = getLastSevenDaysEntries();
  const todayEntry = entries.find((entry) => entry.date === getTodayKey());
  const weekCount = weekEntries.length;
  const weekTotals = getWeeklyTotals(weekEntries);
  const avgCompliance = avg(weekTotals.compliance, weekCount);
  const avgSleep = avg(weekTotals.sleepHours, weekCount);
  const avgAnxiety = avg(weekTotals.anxiety, weekCount);
  const avgHeadache = avg(weekTotals.headache, weekCount);

  const cards = [
    {
      label: "Racha de registro",
      value: `${calculateStreak(entries)} dias`,
      level: calculateStreak(entries) >= 5 ? "good" : calculateStreak(entries) >= 2 ? "warn" : "bad",
    },
    {
      label: "Hoy guardado",
      value: todayEntry ? "Si" : "No",
      level: todayEntry ? "good" : "warn",
    },
    {
      label: "Cumplimiento semana",
      value: `${avgCompliance}%`,
      level: avgCompliance >= 70 ? "good" : avgCompliance >= 50 ? "warn" : "bad",
    },
    {
      label: "Tesis ultimos 7 dias",
      value: `${weekTotals.thesisMinutes} min`,
      level: weekTotals.thesisMinutes >= 200 ? "good" : weekTotals.thesisMinutes >= 80 ? "warn" : "bad",
    },
    {
      label: "Gym semana",
      value: `${weekTotals.gymDays} dias`,
      level: weekTotals.gymDays >= 3 ? "good" : weekTotals.gymDays >= 1 ? "warn" : "bad",
    },
    {
      label: "Promedio sueño",
      value: `${avgSleep} h`,
      level: avgSleep >= 7 ? "good" : avgSleep >= 5.5 ? "warn" : "bad",
    },
    {
      label: "Ansiedad promedio",
      value: avgAnxiety,
      level: avgAnxiety >= 7 ? "bad" : avgAnxiety >= 5 ? "warn" : "good",
    },
    {
      label: "Dolor promedio",
      value: avgHeadache,
      level: avgHeadache >= 7 ? "bad" : avgHeadache >= 5 ? "warn" : "good",
    },
  ];

  $("#dashCards").innerHTML = cards
    .map(
      (card) => `
        <article class="dash-card ${card.level}">
          <strong>${card.value}</strong>
          <span>${card.label}</span>
        </article>
      `,
    )
    .join("");

  renderDashboardTrend(entries);
  renderDashboardHabits(weekEntries);
  renderDashboardInsights(todayEntry, weekTotals, weekCount, avgCompliance);
}

function getWeeklyTotals(entries) {
  return entries.reduce(
    (acc, entry) => {
      const m = entry.metrics || {};
      acc.thesisMinutes += m.thesisMinutes || 0;
      acc.gymDays += entry.checklist?.wentGym || (m.gymMinutes || 0) >= 30 ? 1 : 0;
      acc.sleepHours += m.sleepHours || 0;
      acc.anxiety += m.anxiety || 0;
      acc.energy += m.energy || 0;
      acc.headache += m.headache || 0;
      acc.highPhoneDays += (m.phoneHours || 0) >= 5 ? 1 : 0;
      acc.compliance += entry.dailyCompliance || calculateCompliance(entry.checklist || {});
      return acc;
    },
    {
      thesisMinutes: 0,
      gymDays: 0,
      sleepHours: 0,
      anxiety: 0,
      energy: 0,
      headache: 0,
      highPhoneDays: 0,
      compliance: 0,
    },
  );
}

function calculateStreak(entries) {
  if (!entries.length) return 0;

  const registered = new Set(entries.map((entry) => entry.date));
  const latest = entries[entries.length - 1].date;
  const cursor = new Date(`${latest}T12:00:00`);
  let streak = 0;

  while (registered.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function renderDashboardTrend(entries) {
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const rows = getLastSevenDateKeys().map((dateKey) => {
    const entry = byDate.get(dateKey);
    const value = entry?.dailyCompliance ?? 0;
    const level = value >= 70 ? "good" : value >= 50 ? "warn" : value > 0 ? "bad" : "";

    return `
      <div class="trend-row">
        <div class="trend-meta">
          <span>${formatDateShort(dateKey)}</span>
          <span>${entry ? `${value}%` : "sin registro"}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${level}" style="--value: ${value}%"></div>
        </div>
      </div>
    `;
  });

  $("#dashTrend").innerHTML = rows.join("");
}

function renderDashboardHabits(entries) {
  if (!entries.length) {
    $("#dashHabitBars").innerHTML = `<article class="insight warn">Aun no hay registros esta semana.</article>`;
    return;
  }

  const priorityHabits = [
    "sleepBefore2330",
    "wentGym",
    "didMobility",
    "attendedClasses",
    "workedThesis",
    "focusedWork",
    "noPhoneAbuse",
    "drankWater",
  ];

  $("#dashHabitBars").innerHTML = priorityHabits
    .map((habitId) => {
      const habit = checklistItems.find((item) => item.id === habitId);
      const checked = entries.filter((entry) => entry.checklist?.[habitId]).length;
      const percent = Math.round((checked / entries.length) * 100);
      const level = percent >= 70 ? "good" : percent >= 45 ? "warn" : "bad";

      return `
        <div class="habit-row">
          <div class="habit-meta">
            <span>${habit.label}</span>
            <span>${percent}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${level}" style="--value: ${percent}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderDashboardInsights(todayEntry, totals, count, avgCompliance) {
  const insights = [];

  if (!todayEntry) {
    insights.push({ level: "warn", text: "Hoy todavia no esta guardado. Primero registra, despues ajustas." });
  }

  if (count && avgCompliance >= 70) {
    insights.push({ level: "good", text: "La semana viene estable. Mantener el sistema vale mas que hacerlo perfecto." });
  } else if (count) {
    insights.push({ level: "warn", text: "El foco de la semana es recuperar ritmo sin sobrecargar el dia." });
  }

  if (totals.highPhoneDays >= 3) {
    insights.push({ level: "bad", text: "El celular esta alto varios dias. Conviene poner una barrera concreta esta semana." });
  }

  if (totals.thesisMinutes < 80 && count) {
    insights.push({ level: "warn", text: "La tesis necesita bloques pequenos pero repetidos. Apunta a 40 minutos por dia util." });
  }

  if (!insights.length) {
    insights.push({ level: "good", text: "El tablero esta limpio. Sigue registrando para detectar patrones reales." });
  }

  $("#dashInsights").innerHTML = insights
    .map((item) => `<article class="insight ${item.level}">${item.text}</article>`)
    .join("");
}

function renderSummary() {
  const entries = getLastSevenDaysEntries();
  const count = entries.length;
  const totals = getWeeklyTotals(entries);

  $("#summaryRange").textContent = count ? `${count} de 7 dias` : "Sin datos";

  const cards = [
    { label: "Dias registrados", value: count, level: count >= 5 ? "good" : count >= 3 ? "warn" : "bad" },
    { label: "Total minutos de tesis", value: `${totals.thesisMinutes} min`, level: totals.thesisMinutes >= 200 ? "good" : "warn" },
    { label: "Total dias de gym", value: totals.gymDays, level: totals.gymDays >= 3 ? "good" : "warn" },
    { label: "Promedio de sueño", value: `${avg(totals.sleepHours, count)} h`, level: avg(totals.sleepHours, count) >= 7 ? "good" : "warn" },
    { label: "Promedio de ansiedad", value: avg(totals.anxiety, count), level: avg(totals.anxiety, count) >= 7 ? "bad" : "good" },
    { label: "Promedio de energia", value: avg(totals.energy, count), level: avg(totals.energy, count) >= 7 ? "good" : "warn" },
    { label: "Promedio dolor cabeza", value: avg(totals.headache, count), level: avg(totals.headache, count) >= 7 ? "bad" : "good" },
    { label: "Dias con celular alto", value: totals.highPhoneDays, level: totals.highPhoneDays >= 3 ? "bad" : totals.highPhoneDays ? "warn" : "good" },
    { label: "Cumplimiento general", value: `${avg(totals.compliance, count)}%`, level: avg(totals.compliance, count) >= 70 ? "good" : "warn" },
  ];

  $("#summaryCards").innerHTML = cards
    .map(
      (card) => `
        <article class="summary-card ${card.level}">
          <strong>${card.value}</strong>
          <span>${card.label}</span>
        </article>
      `,
    )
    .join("");

  renderInsights(entries, totals, count);
}

function avg(total, count) {
  return count ? Number((total / count).toFixed(1)) : 0;
}

function renderInsights(entries, totals, count) {
  const insights = [];

  if (!count) {
    insights.push({ level: "warn", text: "Aun no hay datos esta semana. Empieza por registrar hoy." });
  } else {
    insights.push({
      level: avg(totals.compliance, count) >= 70 ? "good" : "warn",
      text:
        avg(totals.compliance, count) >= 70
          ? "Buen nivel general. Sigue buscando estabilidad, no perfeccion."
          : "Hay espacio para ordenar la semana. Un bloque pequeño repetido vale mas que un empujon aislado.",
    });
  }

  if (entries.some((entry) => (entry.metrics?.headache || 0) >= 7)) {
    insights.push({
      level: "bad",
      text: "Aparecio dolor de cabeza alto. Revisa sueño, agua, pantalla y estres en esos dias.",
    });
  }

  if (entries.some((entry) => (entry.metrics?.anxiety || 0) >= 7)) {
    insights.push({
      level: "bad",
      text: "Hubo ansiedad alta. Baja la exigencia operativa y registra patrones sin culparte.",
    });
  }

  $("#weeklyInsights").innerHTML = insights
    .map((item) => `<article class="insight ${item.level}">${item.text}</article>`)
    .join("");
}

function renderHistory() {
  const entries = sortEntries(readEntries()).reverse();
  $("#recordCount").textContent = `${entries.length} ${entries.length === 1 ? "dia" : "dias"}`;
  $("#emptyHistory").classList.toggle("visible", entries.length === 0);

  historyTable.innerHTML = entries
    .map((entry) => {
      const m = entry.metrics || {};
      return `
        <tr>
          <td>${formatDateShort(entry.date)}</td>
          <td>${m.sleepHours || 0} h</td>
          <td>${m.gymMinutes || 0} min</td>
          <td>${m.thesisMinutes || 0} min</td>
          <td>${m.phoneHours || 0} h</td>
          <td>${m.headache || 0}</td>
          <td>${m.anxiety || 0}</td>
          <td>${m.energy || 0}</td>
          <td class="comment-cell">${escapeHtml(entry.comment || "")}</td>
          <td><button class="delete-button" type="button" data-date="${entry.date}">Eliminar</button></td>
        </tr>
      `;
    })
    .join("");

  $$(".delete-button").forEach((button) => {
    button.addEventListener("click", () => deleteEntry(button.dataset.date));
  });
}

function deleteEntry(date) {
  const confirmed = window.confirm(`Eliminar el registro de ${formatDateLong(date)}?`);
  if (!confirmed) return;

  writeEntries(readEntries().filter((entry) => entry.date !== date));
  if (date === getTodayKey()) {
    clearCurrentForm();
  }
  renderAll();
  showToast("Registro eliminado.");
}

function exportCsv() {
  const entries = sortEntries(readEntries());
  if (!entries.length) {
    showToast("No hay registros para exportar todavia.");
    return;
  }

  const headers = [
    "fecha",
    "dormi_antes_2330",
    "fui_gym",
    "hice_postura_movilidad",
    "entre_clases",
    "avance_tesis_check",
    "trabaje_sin_distraerme",
    "no_sali_fiesta",
    "no_abuse_celular",
    "tome_agua",
    "comi_bien",
    "horas_sueno",
    "minutos_gym",
    "minutos_postura",
    "minutos_tesis",
    "horas_celular",
    "dolor_cabeza",
    "ansiedad",
    "energia",
    "estado_animo",
    "cumplimiento_diario",
    "comentario",
    "guardado_utc",
    "guardado_local",
  ];

  const rows = entries.map((entry) => {
    const checklist = entry.checklist || {};
    const metrics = entry.metrics || {};
    return [
      entry.date,
      ...checklistItems.map((item) => (checklist[item.id] ? "1" : "0")),
      ...metricFields.map((field) => metrics[field.id] ?? 0),
      entry.dailyCompliance ?? calculateCompliance(checklist),
      entry.comment || "",
      entry.savedAt || "",
      entry.savedAtLocal || "",
    ];
  });

  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `seguimiento_personal_${getTodayKey()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("CSV exportado. Puedes abrirlo con Excel o Google Sheets.");
}

function saveSheetUrl() {
  const url = $("#sheetUrl").value.trim();
  if (url && !isValidSheetUrl(url)) {
    showToast("La URL debe ser la URL /exec publicada por Google Apps Script.");
    return false;
  }

  if (url) {
    localStorage.setItem(SHEETS_URL_KEY, url);
    showToast("URL de Google Sheets guardada. Desde ahora se enviara al guardar.");
  } else {
    localStorage.removeItem(SHEETS_URL_KEY);
    showToast("Conexion con Google Sheets desactivada.");
  }

  updateSheetStatus();
  if (url) {
    setSheetConfigVisible(false);
  }
  return true;
}

async function syncTodayToSheets() {
  if (!getSheetUrl()) {
    setSheetConfigVisible(true);
    showToast("Primero pega y guarda la URL de Apps Script.");
    return;
  }

  const entry = collectFormData();
  showToast("Enviando el registro de hoy a Google Sheets...");
  await sendEntryToSheets(entry);
}

function toggleSheetConfig() {
  setSheetConfigVisible($("#sheetConfig").hidden);
}

function setSheetConfigVisible(isVisible) {
  $("#sheetConfig").hidden = !isVisible;
  $("#toggleSheetConfig").textContent = isVisible ? "Ocultar conexion" : "Editar conexion";
}

function disconnectSheet() {
  const confirmed = window.confirm("Desconectar Google Sheets de esta app?");
  if (!confirmed) return;

  localStorage.removeItem(SHEETS_URL_KEY);
  $("#sheetUrl").value = "";
  updateSheetStatus();
  setSheetConfigVisible(false);
  showToast("Google Sheets desconectado. El guardado local sigue activo.");
}

function getSheetUrl() {
  return localStorage.getItem(SHEETS_URL_KEY) || "";
}

function isValidSheetUrl(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(url);
}

function updateSheetStatus() {
  const connected = Boolean(getSheetUrl());
  $("#sheetStatus").textContent = connected ? "Conectado" : "No conectado";
  $("#sheetStatus").classList.toggle("connected", connected);
}

async function sendEntryToSheets(entry) {
  const url = getSheetUrl();
  if (!url) return false;

  try {
    await fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "upsertDailyEntry",
        source: "seguimiento-personal",
        entry,
      }),
    });

    showToast("Enviado a Google Sheets. Revisa la hoja para confirmarlo.");
    return true;
  } catch (error) {
    console.error(error);
    showToast("No se pudo enviar a Sheets. El registro local sigue guardado.");
    return false;
  }
}

function csvEscape(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showView(targetId) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === targetId));
  $$(".tab-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.target === targetId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function applySavedTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  document.body.classList.toggle("dark", saved === "dark");
  $("#themeLabel").textContent = saved === "dark" ? "Claro" : "Oscuro";
}

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  $("#themeLabel").textContent = isDark ? "Claro" : "Oscuro";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}
