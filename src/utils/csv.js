import { parse } from "csv-parse";
import iconv from "iconv-lite";

function decodeBuffer(buf) {
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return buf.toString("utf8");
  }
  try {
    return buf.toString("utf8");
  } catch {
    return iconv.decode(buf, "win1252");
  }
}

/**
 * @param {Buffer} buf
 * @param {string[]} headers
 * @returns {Promise<object[]>}
 */
export function parseCsv(buf, headers) {
  return new Promise((resolve, reject) => {
    let input = decodeBuffer(buf);
    const rows = [];
    const parser = parse(input, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    parser.on("readable", () => {
      let record;
      while ((record = parser.read())) {
        rows.push(record);
      }
    });

    parser.on("error", (err) => {
      err.status = 400;
      err.code = "CSV_PARSE_ERROR";
      reject(err);
    });

    parser.on("end", () => {
      if (rows.length === 0) {
        return reject(
          Object.assign(new Error("CSV file is empty"), {
            status: 400,
            code: "CSV_EMPTY",
          })
        );
      }
      const actualHeaders = Object.keys(rows[0]);
      const missing = headers.filter((h) => !actualHeaders.includes(h));
      if (missing.length) {
        return reject(
          Object.assign(
            new Error(`Missing CSV headers: ${missing.join(", ")}`),
            {
              status: 400,
              code: "CSV_HEADERS_MISSING",
            }
          )
        );
      }
      resolve(rows);
    });
  });
}

export function toCsv(rows, headers) {
  const escape = (v) => {
    const s = String(v ?? "");
    if (s.includes(",") || s.includes("\n") || s.includes('"')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  const head = headers.join(",");
  const body = rows
    .map((r) => headers.map((h) => escape(r[h])).join(","))
    .join("\n");
  return head + "\n" + body + "\n";
}
