import XLSX from "xlsx";

/**
 * @param {Buffer} buffer - File buffer from multer
 * @param {string[]} requiredHeaders - Headers that must exist
 * @returns {Array<Object>} - Array of parsed rows
 */
export function parseExcel(buffer, requiredHeaders = []) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  if (rows.length === 0) {
    throw new Error("Empty Excel file");
  }
  const missing = requiredHeaders.filter((h) => !(h in rows[0]));
  if (missing.length) {
    const err = new Error(`Missing headers: ${missing.join(", ")}`);
    err.code = "XLSX_HEADERS_MISSING";
    throw err;
  }

  return rows;
}

/**
 * @param {Array<Object>} data - Array of objects to export
 * @param {string} sheetName - Name of the Excel sheet
 * @returns {Buffer}
 */
export function toExcel(data, sheetName = "Sheet1") {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}
