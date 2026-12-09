const RESPONSES_SHEET_ID = '1kQhhjey2T16EGpjw1VSxUqpLYxQAPTdd64dE3ha4pw0';

function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let responses = null;
  const data = {
    activities: readTab(ss, 'Activities'),
    board: readTab(ss, 'Board'),
    partners: readTab(ss, 'Partners'),
    albums: readTab(ss, 'Albums').concat(readTab(ss, 'Album')),
    photos: readTab(ss, 'Photos').concat(readTab(ss, 'Photo')),
    forms: readTab(ss, 'Forms').map(function (f) {
      const max = parseMax(f.max);
      let count = 0;
      if (max !== null) {
        if (!responses) responses = SpreadsheetApp.openById(RESPONSES_SHEET_ID);
        count = countSignups(responses, f.id);
      }
      const full = max !== null && count >= max;
      return {
        id: f.id,
        title: f.title,
        description: f.description,
        open: String(f.open).toUpperCase() === 'TRUE',
        full: full,
        spotsLeft: max === null ? null : Math.max(max - count, 0),
        fields: parseFields(f.fields),
      };
    }),
  };
  return json(data);
}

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
    if (String(form.open).toUpperCase() !== 'TRUE') return json({ ok: false, error: 'This sign-up has closed.' });

    const responses = SpreadsheetApp.openById(RESPONSES_SHEET_ID);
    const max = parseMax(form.max);
    const waitlist = max !== null && countSignups(responses, formId) >= max;

    const fields = parseFields(form.fields);
    let sheet = responses.getSheetByName(formId);
    if (!sheet) {
      sheet = responses.insertSheet(formId);
      sheet.appendRow(['Timestamp'].concat(fields.map(function (f) { return f.name; })));
    }

    let headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    if (headers.indexOf('Status') === -1) {
      sheet.getRange(1, headers.length + 1).setValue('Status');
      headers = headers.concat('Status');
    }
    const row = headers.map(function (h) {
      if (h === 'Timestamp') return new Date();
      if (h === 'Status') return waitlist ? 'Waitlist' : 'Registered';
      return values[h] !== undefined ? String(values[h]) : '';
    });
    const position = waitlist ? countWaitlist(sheet) + 1 : null;
    sheet.appendRow(row);
    return json({ ok: true, waitlist: waitlist, position: position });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function parseMax(value) {
  const n = parseInt(String(value || '').trim(), 10);
  return isNaN(n) || n <= 0 ? null : n;
}

function countSignups(responses, formId) {
  const sheet = responses.getSheetByName(String(formId));
  if (!sheet || sheet.getLastRow() < 2) return 0;
  const rows = sheet.getDataRange().getDisplayValues();
  const statusCol = rows.shift().indexOf('Status');
  return rows.filter(function (r) {
    return r.join('').trim() !== '' && (statusCol === -1 || r[statusCol] !== 'Waitlist');
  }).length;
}

function countWaitlist(sheet) {
  const rows = sheet.getDataRange().getDisplayValues();
  const statusCol = rows.shift().indexOf('Status');
  if (statusCol === -1) return 0;
  return rows.filter(function (r) { return r[statusCol] === 'Waitlist'; }).length;
}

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
      const colon = s.indexOf(':');
      let name = (colon === -1 ? s : s.slice(0, colon)).trim();
      let type = (colon === -1 ? 'text' : s.slice(colon + 1)).trim();
      const required = name.endsWith('*');
      if (required) name = name.slice(0, -1).trim();

      let options = [];
      const m = type.match(/^(radio|select)\((.*)\)$/);
      if (m) {
        type = m[1];
        options = m[2].split('|').map(function (o) { return o.trim(); }).filter(Boolean);
      }
      return { name: name, type: type, required: required, options: options };
    });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}