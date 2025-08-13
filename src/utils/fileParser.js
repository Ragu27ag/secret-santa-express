import { parseCsv } from "./csv.js";
import { parseExcel } from "./excel.js";

/**
 * @param {Object} file
 * @param {string[]} requiredHeaders
 */
export async function parseFile(file, requiredHeaders) {
  const mimetype = file.mimetype.toLowerCase();

  if (
    mimetype.includes("spreadsheetml") ||
    file.originalname.endsWith(".xlsx")
  ) {
    return parseExcel(file.buffer, requiredHeaders);
  } else if (mimetype.includes("csv") || file.originalname.endsWith(".csv")) {
    return await parseCsv(file.buffer, requiredHeaders);
  } else {
    const err = new Error("Unsupported file type. Please upload CSV or XLSX.");
    err.code = "UNSUPPORTED_FILE_TYPE";
    throw err;
  }
}
