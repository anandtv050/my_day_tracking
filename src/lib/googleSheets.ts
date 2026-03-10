/* eslint-disable @typescript-eslint/no-explicit-any */

// Calls our own /api/sheets proxy route (no CORS issues)
async function callScript(payload: any): Promise<any> {
  const res = await fetch("/api/sheets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchSheetData(sheetName: string): Promise<any[]> {
  try {
    const json = await callScript({ action: "read", sheet: sheetName });
    return json.data || [];
  } catch (error) {
    console.error(`Error fetching ${sheetName}:`, error);
    return [];
  }
}

export async function appendToSheet(
  sheetName: string,
  row: (string | number)[]
): Promise<boolean> {
  try {
    const json = await callScript({ action: "append", sheet: sheetName, row });
    return json.success === true;
  } catch (error) {
    console.error(`Error appending to ${sheetName}:`, error);
    return false;
  }
}

export async function deleteSheetRow(
  sheetName: string,
  rowIndex: number
): Promise<boolean> {
  try {
    const json = await callScript({ action: "delete", sheet: sheetName, rowIndex });
    return json.success === true;
  } catch (error) {
    console.error(`Error deleting from ${sheetName}:`, error);
    return false;
  }
}

export async function updateSheetRow(
  sheetName: string,
  rowIndex: number,
  row: (string | number)[]
): Promise<boolean> {
  try {
    const json = await callScript({ action: "update", sheet: sheetName, rowIndex, row });
    return json.success === true;
  } catch (error) {
    console.error(`Error updating ${sheetName}:`, error);
    return false;
  }
}
