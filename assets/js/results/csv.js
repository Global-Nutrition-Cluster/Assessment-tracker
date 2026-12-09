// CSV download shared by "Latest results by country" and the country profile.

/** One CSV cell: quoted when it holds a comma, a quote or a line break. */
export function csvCell(value) {
  const text = value == null ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Save the rows as a CSV file.
 * @param {Array<Array>} lines  header row first
 * @param {string} fileName
 */
export function downloadCsv(lines, fileName) {
  const text = lines.map((line) => line.map(csvCell).join(',')).join('\r\n');
  // The BOM makes Excel open the accents (Côte d'Ivoire…) correctly
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** Today as yyyy-mm-dd, for file names. */
export function today() {
  return new Date().toISOString().slice(0, 10);
}
