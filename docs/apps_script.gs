const SHEET_NAME = "Registros";
const TIMEZONE = "America/Lima";

const HEADERS = [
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
  "guardado_local"
];

function doPost(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: false,
        error: "doPost necesita recibir datos desde la app web. Para probar manualmente ejecuta testSetup."
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const payload = JSON.parse(e.postData.contents);
  const entry = payload.entry || payload;
  const sheet = getOrCreateSheet_();

  ensureHeaders_(sheet);
  upsertEntry_(sheet, entry);
  formatSheet_(sheet);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, date: entry.date }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, app: "seguimiento-personal" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function testSetup() {
  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
  formatSheet_(sheet);

  return {
    ok: true,
    message: "Hoja Registros lista",
    sheetName: sheet.getName()
  };
}

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function ensureHeaders_(sheet) {
  if (sheet.getMaxColumns() < HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), HEADERS.length - sheet.getMaxColumns());
  }

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);
}

function upsertEntry_(sheet, entry) {
  const row = buildRow_(entry);
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    sheet.appendRow(row);
    return;
  }

  const dates = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  const existingIndex = dates.findIndex((value) => String(value).slice(0, 10) === entry.date);

  if (existingIndex >= 0) {
    sheet.getRange(existingIndex + 2, 1, 1, row.length).setValues([row]);
  } else {
    sheet.appendRow(row);
  }
}

function buildRow_(entry) {
  const checklist = entry.checklist || {};
  const metrics = entry.metrics || {};

  return [
    entry.date,
    Boolean(checklist.sleepBefore2330),
    Boolean(checklist.wentGym),
    Boolean(checklist.didMobility),
    Boolean(checklist.attendedClasses),
    Boolean(checklist.workedThesis),
    Boolean(checklist.focusedWork),
    Boolean(checklist.noParty),
    Boolean(checklist.noPhoneAbuse),
    Boolean(checklist.drankWater),
    Boolean(checklist.ateWell),
    metrics.sleepHours || 0,
    metrics.gymMinutes || 0,
    metrics.mobilityMinutes || 0,
    metrics.thesisMinutes || 0,
    metrics.phoneHours || 0,
    metrics.headache || 0,
    metrics.anxiety || 0,
    metrics.energy || 0,
    metrics.mood || 0,
    entry.dailyCompliance || 0,
    entry.comment || "",
    entry.savedAt || new Date().toISOString(),
    entry.savedAtLocal || Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd HH:mm:ss")
  ];
}

function formatSheet_(sheet) {
  trimEmptyRows_(sheet);

  const lastDataRow = getLastDataRowByDate_(sheet);
  const dataRows = Math.max(lastDataRow - 1, 0);
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);

  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground("#18202f")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.getRange(2, 2, availableRows, 10).clearDataValidations();

  if (dataRows > 0) {
    normalizeChecklistValues_(sheet, dataRows);

    sheet.getRange(2, 2, dataRows, 10)
      .setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build())
      .setHorizontalAlignment("center");

    sheet.getRange(2, 12, dataRows, 10).setHorizontalAlignment("center");
    sheet.getRange(2, 1, dataRows, 1).setNumberFormat("yyyy-mm-dd");
    sheet.getRange(2, 12, dataRows, 4).setNumberFormat("0");
    sheet.getRange(2, 16, dataRows, 1).setNumberFormat("0.0");
    sheet.getRange(2, 17, dataRows, 5).setNumberFormat("0");
    sheet.getRange(2, 22, dataRows, 1).setWrap(true).setVerticalAlignment("top");
    sheet.getRange(2, 23, dataRows, 2).setNumberFormat("@");
  }

  sheet.setColumnWidth(1, 105);
  sheet.setColumnWidths(2, 10, 125);
  sheet.setColumnWidths(12, 10, 118);
  sheet.setColumnWidth(22, 260);
  sheet.setColumnWidth(23, 210);
  sheet.setColumnWidth(24, 170);

  applyConditionalFormatting_(sheet);
}

function getLastDataRowByDate_(sheet) {
  const maxRows = sheet.getMaxRows();
  if (maxRows < 2) return 1;

  const dates = sheet.getRange(2, 1, maxRows - 1, 1).getValues().flat();
  for (let index = dates.length - 1; index >= 0; index--) {
    if (dates[index] !== "" && dates[index] !== null) {
      return index + 2;
    }
  }

  return 1;
}

function trimEmptyRows_(sheet) {
  const lastDataRow = getLastDataRowByDate_(sheet);
  const maxRows = sheet.getMaxRows();
  const firstEmptyRow = Math.max(lastDataRow + 1, 2);

  if (firstEmptyRow <= maxRows) {
    sheet.getRange(firstEmptyRow, 2, maxRows - firstEmptyRow + 1, 10)
      .clearContent()
      .clearDataValidations();
  }

  const rowsToDelete = maxRows - Math.max(lastDataRow, 2);
  if (rowsToDelete > 0) {
    sheet.deleteRows(Math.max(lastDataRow, 2) + 1, rowsToDelete);
  }
}

function normalizeChecklistValues_(sheet, dataRows) {
  const range = sheet.getRange(2, 2, dataRows, 10);
  const values = range.getValues().map((row) =>
    row.map((value) => value === true || value === 1 || value === "1" || value === "TRUE")
  );

  range.setValues(values);
}

function applyConditionalFormatting_(sheet) {
  const lastDataRow = getLastDataRowByDate_(sheet);
  if (lastDataRow < 2) {
    sheet.setConditionalFormatRules([]);
    return;
  }

  const dataRows = lastDataRow - 1;
  const phoneRange = sheet.getRange(2, 16, dataRows, 1);
  const headacheRange = sheet.getRange(2, 17, dataRows, 1);
  const anxietyRange = sheet.getRange(2, 18, dataRows, 1);
  const energyRange = sheet.getRange(2, 19, dataRows, 1);
  const complianceRange = sheet.getRange(2, 21, dataRows, 1);

  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(5)
      .setBackground("#f8d7da")
      .setRanges([phoneRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(7)
      .setBackground("#f8d7da")
      .setRanges([headacheRange, anxietyRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(7)
      .setBackground("#d7f3df")
      .setRanges([energyRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberLessThan(50)
      .setBackground("#f8d7da")
      .setRanges([complianceRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberBetween(50, 69)
      .setBackground("#fff3cd")
      .setRanges([complianceRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenNumberGreaterThanOrEqualTo(70)
      .setBackground("#d7f3df")
      .setRanges([complianceRange])
      .build()
  ];

  sheet.setConditionalFormatRules(rules);
}
