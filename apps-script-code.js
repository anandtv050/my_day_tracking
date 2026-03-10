// =====================================================
// COPY THIS INTO: Extensions > Apps Script (in your Google Sheet)
// Then: Deploy > Manage deployments > Edit > New version > Deploy
// =====================================================

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = {
    Workouts: ["Date", "Exercise", "Sets", "Reps", "Weight", "Notes"],
    Meals: ["Date", "Meal", "Calories", "Protein"],
    Plans: ["Month", "Type", "Goal", "Details"],
    Diary: ["Date", "Content"],
    Money: ["Date", "Type", "Amount", "From", "Note"],
    BodyWeight: ["Date", "Weight", "Note"],
    Settings: ["Calories", "Protein"],
  };
  for (var name in sheets) {
    var ws = ss.getSheetByName(name);
    if (!ws) ws = ss.insertSheet(name);
    if (!ws.getRange("A1").getValue()) {
      ws.getRange(1, 1, 1, sheets[name].length).setValues([sheets[name]]);
      ws.getRange(1, 1, 1, sheets[name].length).setFontWeight("bold");
    }
  }
  // Add default settings row if empty
  var settingsSheet = ss.getSheetByName("Settings");
  if (settingsSheet.getLastRow() < 2) {
    settingsSheet.appendRow([2500, 150]);
  }
}

function doPost(e) {
  var p = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ws = ss.getSheetByName(p.sheet);
  if (!ws) return send({ error: "Sheet not found: " + p.sheet });

  if (p.action === "read") {
    var data = ws.getDataRange().getValues();
    if (data.length <= 1) return send({ data: [] });
    var headers = data[0], rows = [];
    for (var i = 1; i < data.length; i++) {
      var row = {};
      for (var j = 0; j < headers.length; j++) row[headers[j]] = data[i][j];
      rows.push(row);
    }
    return send({ data: rows });
  }
  if (p.action === "append") { ws.appendRow(p.row); return send({ success: true }); }
  if (p.action === "delete") { if (p.rowIndex > 1) ws.deleteRow(p.rowIndex); return send({ success: true }); }
  if (p.action === "update") {
    if (p.rowIndex > 1 && p.row) {
      ws.getRange(p.rowIndex, 1, 1, p.row.length).setValues([p.row]);
    }
    return send({ success: true });
  }
  return send({ error: "Unknown action" });
}

function doGet() { return send({ status: "ok" }); }

function send(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
