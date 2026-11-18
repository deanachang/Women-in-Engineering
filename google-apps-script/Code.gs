/**
 * Women in Engineering TU/e — Google Sheets backend
 *
 * Paste this into Extensions → Apps Script of your CONTENT spreadsheet.
 *
 * CONTENT spreadsheet (you edit this) needs these tabs with these headers in row 1:
 *   Activities: id | title | category | date | time | location | description | image
 *   Board:      id | name | role | bio | photo
 *   Partners:   name | logo | url            (optional; leave empty to hide the section)
 *   Forms:      id | title | description | open | fields
 *
 *   "date"  → write as 2026-11-20 (year-month-day)
 *   "image" / "photo" / "logo" → a direct link to an image
 *   Give an activity and its form the same id to show a "Sign up" button on the activity.
 *
 *   "open"   → TRUE or FALSE (checkbox works)
 *   "fields" → comma-separated list. Add * for required, :type for input type.
 *              Example: Name*, Email*:email, Study programme, Dietary requirements:textarea
 *
 * RESPONSES spreadsheet (sign-ups land here): a separate, empty spreadsheet.
 * Each form gets its own tab automatically, named after the form id.
 */

const RESPONSES_SHEET_ID = '1kQhhjey2T16EGpjw1VSxUqpLYxQAPTdd64dE3ha4pw0';

// GET → returns all site content as JSON
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = {
    activities: readTab(ss, 'Activities'),
    board: readTab(ss, 'Board'),
    partners: readTab(ss, 'Partners'),
    forms: readTab(ss, 'Forms').map(function (f) {
      return {
        id: f.id,
        title: f.title,
        description: f.description,
        open: String(f.open).toUpperCase() === 'TRUE',
        fields: parseFields(f.fields),
      };
    }),
  };
  return json(data);
}

// POST → appends one sign-up to the Responses spreadsheet
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents);
    const formId = String(body.formId || '');
    const values = body.values || {};

    const form = readTab(SpreadsheetApp.getActiveSpreadsheet(), 'Forms')
      .find(function (f) { return f.id === formId; });
    if (!form) return json({ ok: false, error: 'Unknown form' });
    if (String(form.open).toUpperCase() !== 'TRUE') return json({ ok: false, error: 'Form is closed' });

    const fields = parseFields(form.fields);
    const responses = SpreadsheetApp.openById(RESPONSES_SHEET_ID);
    let sheet = responses.getSheetByName(formId);
    if (!sheet) {
      sheet = responses.insertSheet(formId);
      sheet.appendRow(['Timestamp'].concat(fields.map(function (f) { return f.name; })));
    }

    // Match columns by header, so you can reorder columns in the sheet safely
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = headers.map(function (h) {
      return h === 'Timestamp' ? new Date() : (values[h] !== undefined ? String(values[h]) : '');
    });
    sheet.appendRow(row);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// ---------- helpers ----------

function readTab(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getDataRange().getDisplayValues();
  const headers = rows.shift();
  return rows
    .filter(function (r) { return r.join('').trim() !== ''; })
    .map(function (r) {
      const obj = {};
      headers.forEach(function (h, i) { obj[String(h).trim()] = r[i]; });
      return obj;
    });
}

function parseFields(str) {
  return String(str || '')
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(Boolean)
    .map(function (s) {
      const parts = s.split(':');
      let name = parts[0].trim();
      const type = (parts[1] || 'text').trim();
      const required = name.endsWith('*');
      if (required) name = name.slice(0, -1).trim();
      return { name: name, type: type, required: required };
    });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}