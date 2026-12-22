// Run setup once from the private spreadsheet's bound Apps Script editor.
function setup() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  if (!props.getProperty('LEAD_SECRET')) props.setProperty('LEAD_SECRET', Utilities.getUuid() + Utilities.getUuid());
}

function output(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('LEAD_SECRET');
  if (!secret || !e.postData || e.postData.contents.length > 8192) return output({ok:false});
  const {secret: supplied, lead} = JSON.parse(e.postData.contents);
  if (secret !== supplied || !lead || lead.consent !== true) return output({ok:false});
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sheet = book.getSheetByName('Leads') || book.insertSheet('Leads');
    const headers = ['Submitted At (IST)','Name','Email','Phone','Qualification','Reason for Visit','Desired Country','Page','Enquiry ID','Status','Assigned counsellor','Follow-up date','Remarks','Consent'];
    if (!sheet.getLastRow()) {
      sheet.appendRow(headers);
      sheet.getRange(1,1,1,headers.length).setFontWeight('bold').setBackground('#ad4100').setFontColor('#ffffff');
      sheet.setFrozenRows(1);
    }
    const last = sheet.getLastRow();
    if (last > 1 && sheet.getRange(2,9,last-1,1).createTextFinder(lead.id).matchEntireCell(true).findNext())
      return output({ok:true,id:lead.id});
    const cache = CacheService.getScriptCache();
    const key = 'phone-' + lead.phone.replace(/\D/g,'');
    const count = Number(cache.get(key) || 0);
    if (count >= 3) return output({limited:true});
    const safe = value => /^[=+\-@]/.test(value) ? "'" + value : value;
    const stamp = Utilities.formatDate(new Date(),'Asia/Kolkata','yyyy-MM-dd HH:mm:ss');
    const values = [lead.name,lead.email,lead.phone,lead.qualification,lead.reason,lead.country,lead.page];
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(['New','Contacted','Processing','Converted','Closed'],true).setAllowInvalid(false).build();
    sheet.getRange(last+1,10).setDataValidation(rule);
    sheet.getRange(last+1,4).setNumberFormat('@');
    sheet.getRange(last+1,1,1,headers.length).setValues([[stamp,...values.map(safe),lead.id,'New','','','','Yes']]);
    SpreadsheetApp.flush();
    cache.put(key,String(count+1),600);
    return output({ok:true,id:lead.id});
  } finally {
    lock.releaseLock();
  }
}
