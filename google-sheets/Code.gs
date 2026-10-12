/**
 * Overseas Migrate – Google Sheets lead collector
 *
 * Paste this into Extensions → Apps Script of your Google Sheet,
 * then Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * and copy the Web App URL (ends in /exec) into CONFIG.formEndpoint in js/main.js.
 */

const SHEET_NAME = 'Leads';
const HEADERS = ['Submitted At', 'Name', 'Email', 'Phone', 'Qualification', 'Reason for Visit', 'Desired Country', 'Page'];

// Optional: get an email for every new lead (leave '' to disable)
const NOTIFY_EMAIL = '';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const data = JSON.parse((e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setFontWeight('bold').setBackground('#F97316').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }

    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
    // Prefix values starting with = + - @ so spreadsheet formulas can't be injected
    const safe = v => {
      v = String(v == null ? '' : v).trim().slice(0, 500);
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    };

    sheet.appendRow([
      stamp,
      safe(data.name),
      safe(data.email),
      safe(data.phone),
      safe(data.qualification),
      safe(data.reason),
      safe(data.country),
      safe(data.page)
    ]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: 'New consultation request – ' + safe(data.name),
        body: HEADERS.slice(1, 7).map((h, i) =>
          h + ': ' + [data.name, data.email, data.phone, data.qualification, data.reason, data.country][i]
        ).join('\n')
      });
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Visiting the /exec URL in a browser should show this message
function doGet() {
  return ContentService.createTextOutput('Overseas Migrate lead collector is running.');
}
