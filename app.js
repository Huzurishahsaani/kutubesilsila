/**
 * GitHub Pages API Bridge (Add this as a new file named Api.gs in Google Apps Script)
 * Provides a JSON doPost(e) endpoint for the external GitHub Pages frontend.
 * Uses an explicit allow-list so internal helper functions cannot be invoked remotely.
 */
const GITHUB_API_ALLOWLIST_ = {
  loginUser: function (a) { return loginUser(a[0], a[1]); },
  registerUserRequest: function (a) { return registerUserRequest(a[0]); },
  logoutUser: function (a) { return logoutUser(a[0]); },
  getBootstrapData: function (a) { return getBootstrapData(a[0]); },
  recordBookRead: function (a) { return recordBookRead(a[0], a[1]); },
  submitBookRequest: function (a) { return submitBookRequest(a[0], a[1]); },
  submitQalmiPermissionRequest: function (a) { return submitQalmiPermissionRequest(a[0], a[1]); },
  adminGetDashboard: function (a) { return adminGetDashboard(a[0]); },
  adminUpdateBook: function (a) { return adminUpdateBook(a[0], a[1]); },
  adminSetBookStatus: function (a) { return adminSetBookStatus(a[0], a[1], a[2]); },
  adminAddBook: function (a) { return adminAddBook(a[0], a[1]); },
  adminSaveUser: function (a) { return adminSaveUser(a[0], a[1]); },
  adminUpdateRequestStatus: function (a) { return adminUpdateRequestStatus(a[0], a[1], a[2], a[3], a[4]); },
  adminSaveSettings: function (a) { return adminSaveSettings(a[0], a[1], a[2]); },
  adminExportBackup: function (a) { return adminExportBackup(a[0]); },
  syncLibraryFromDrive: function (a) {
    requireAdmin_(a[0]);
    return syncLibraryFromDrive();
  }
};

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const action = String(payload.action || '').trim();
    const args = Array.isArray(payload.args) ? payload.args : [];

    const handler = GITHUB_API_ALLOWLIST_[action];
    if (!handler) {
      return jsonResponse_({ ok: false, error: 'غیر مجاز درخواست: ' + action });
    }

    const result = handler(args);
    return jsonResponse_({ ok: true, data: result });
  } catch (err) {
    return jsonResponse_({ ok: false, error: (err && err.message) ? err.message : 'سرور میں خرابی پیش آئی۔' });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * صرف Apps Script ایڈیٹر سے ایک بار Run کرنے کے لیے (ریموٹ API میں شامل نہیں ہے)
 * ایڈمن (9422619191) کا پاسورڈ "1959" پر محفوظ ہیش (v2) کے ساتھ تبدیل کرتا ہے۔
 */
function setAdminPassword1959() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.USERS);
  if (!sheet || sheet.getLastRow() < 2) {
    throw new Error('صارفین کی شیٹ نہیں ملی۔');
  }
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getValues();
  for (let i = 0; i < rows.length; i++) {
    const userId = String(rows[i][0] || '').trim();
    const phone = normalizePhone_(rows[i][2]);
    const role = String(rows[i][4] || '').trim();
    if (userId === 'ADM-001' || phone === '9422619191' || role === 'ایڈمن') {
      sheet.getRange(i + 2, 4).setValue(hashPassword_('1959'));
      if (typeof clearFailedLogins_ === 'function') {
        clearFailedLogins_(phone);
      }
      if (typeof logAudit_ === 'function') {
        logAudit_('ADMIN_PASSWORD_RESET', '9422619191', 'ایڈمن پاسورڈ Apps Script سے تبدیل کیا گیا');
      }
      Logger.log('ایڈمن پاسورڈ کامیابی سے 1959 پر اپڈیٹ ہو گیا: ' + phone);
      return;
    }
  }
  throw new Error('ایڈمن ریکارڈ نہیں ملا۔');
}
