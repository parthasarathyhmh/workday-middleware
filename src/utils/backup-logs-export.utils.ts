import * as ExcelJS from 'exceljs';
import JSZip from 'jszip';

/** Split Excel files when they exceed ~4 MB (between 3–5 MB target). */
const MAX_EXCEL_FILE_BYTES = 4 * 1024 * 1024;

type ExportFile = {
  name: string;
  buffer: Buffer;
};

function collectColumns(docs: Record<string, unknown>[]): string[] {
  const keys = new Set<string>();
  for (const doc of docs) {
    for (const key of Object.keys(doc)) {
      if (key !== '__v') {
        keys.add(key);
      }
    }
  }
  return Array.from(keys).sort();
}

function toExcelCellValue(value: unknown): string | number | boolean | Date {
  if (value === null || value === undefined) {
    return '';
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  return String(value);
}

async function buildExcelBuffer(
  docs: Record<string, unknown>[],
  sheetName: string,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);
  const columns = collectColumns(docs);

  worksheet.columns = columns.map((key) => ({
    header: key,
    key,
    width: Math.min(Math.max(key.length + 2, 12), 40),
  }));

  for (const doc of docs) {
    const row: Record<string, string | number | boolean | Date> = {};
    for (const key of columns) {
      row[key] = toExcelCellValue(doc[key]);
    }
    worksheet.addRow(row);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

async function splitIntoExcelFiles(
  docs: Record<string, unknown>[],
  baseName: string,
  sheetName: string,
): Promise<ExportFile[]> {
  if (docs.length === 0) {
    const buffer = await buildExcelBuffer([], sheetName);
    return [{ name: `${baseName}_part1.xlsx`, buffer }];
  }

  const files: ExportFile[] = [];
  let chunkStart = 0;
  let part = 1;

  while (chunkStart < docs.length) {
    let low = 1;
    let high = docs.length - chunkStart;
    let bestFit = 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const candidate = docs.slice(chunkStart, chunkStart + mid);
      const buffer = await buildExcelBuffer(candidate, sheetName);

      if (buffer.length <= MAX_EXCEL_FILE_BYTES) {
        bestFit = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    const chunk = docs.slice(chunkStart, chunkStart + bestFit);
    const buffer = await buildExcelBuffer(chunk, sheetName);
    files.push({
      name: `${baseName}_part${part}.xlsx`,
      buffer,
    });

    chunkStart += bestFit;
    part += 1;
  }

  return files;
}

async function createZipBuffer(files: ExportFile[]): Promise<Buffer> {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.name, file.buffer);
  }
  return zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

function buildExportBaseName(
  prefix: string,
  startDate: string,
  endDate: string,
): string {
  const from = startDate.slice(0, 10);
  const to = endDate.slice(0, 10);
  return `${prefix}_${from}_${to}`;
}

export async function createBackupLogsExportZip(
  docs: Record<string, unknown>[],
  exportPrefix: string,
  sheetName: string,
  startDate: string,
  endDate: string,
): Promise<{ buffer: Buffer; filename: string }> {
  const baseName = buildExportBaseName(exportPrefix, startDate, endDate);
  const excelFiles = await splitIntoExcelFiles(docs, baseName, sheetName);
  const zipBuffer = await createZipBuffer(excelFiles);

  return {
    buffer: zipBuffer,
    filename: `${baseName}.zip`,
  };
}
