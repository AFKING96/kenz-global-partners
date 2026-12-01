import type { ContactSubmission, SubmissionStatus } from "@/lib/firestore";
import { normalizeEmail, validateEmail, validatePhone } from "@/lib/validation";

export type CsvFieldKey =
  | "name"
  | "company"
  | "email"
  | "phone"
  | "message"
  | "date"
  | "status"
  | "internalNotes";

export type ColumnMapping = Record<CsvFieldKey, string>;

export interface ParsedCsvData {
  headers: string[];
  rows: Record<string, string>[];
}

export type DuplicateKind = "none" | "existing" | "in_file";

export interface ValidatedCsvRow {
  rowNumber: number;
  name: string;
  company: string;
  email: string;
  normalizedEmail: string;
  phone: string;
  message: string;
  parsedDate: Date | null;
  usedFallbackDate: boolean;
  rawDate: string;
  status: SubmissionStatus;
  rawStatus: string;
  usedFallbackStatus: boolean;
  internalNotes: string;
  duplicateKind: DuplicateKind;
  isValid: boolean;
  validationErrors: string[];
  warnings: string[];
}

export interface CsvPreviewSummary {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateRows: number;
  existingDuplicateRows: number;
  inFileDuplicateRows: number;
  rows: ValidatedCsvRow[];
}

export { normalizeEmail };

const HEADER_ALIASES: Record<CsvFieldKey, string[]> = {
  name: [
    "name",
    "full name",
    "fullname",
    "customer name",
    "client name",
    "contact name",
    "lead name",
    "الاسم",
  ],
  company: [
    "company",
    "company name",
    "organization",
    "organisation",
    "business",
    "الشركة",
  ],
  email: [
    "email",
    "email address",
    "e-mail",
    "mail",
    "work email",
    "البريد",
    "البريد الإلكتروني",
  ],
  phone: [
    "phone",
    "phone number",
    "phonenumber",
    "mobile",
    "mobile number",
    "telephone",
    "tel",
    "whatsapp",
    "contact number",
    "رقم الهاتف",
    "الهاتف",
    "الجوال",
    "الموبايل",
  ],
  message: [
    "message",
    "inquiry",
    "enquiry",
    "details",
    "comment",
    "comments",
    "description",
    "الرسالة",
  ],
  date: [
    "date",
    "created at",
    "created_at",
    "createdat",
    "submitted at",
    "submission date",
    "timestamp",
    "التاريخ",
  ],
  status: ["status", "lead status", "stage", "crm status", "الحالة"],
  internalNotes: [
    "internal notes",
    "internalnotes",
    "internal_notes",
    "admin notes",
    "crm notes",
    "notes",
    "ملاحظات",
  ],
};

function detectDelimiter(text: string): "," | ";" | "\t" {
  // Inspect first non-empty line outside quotes to handle semicolon/tab Excel CSV exports
  let inQuotes = false;
  let commaCount = 0;
  let semiCount = 0;
  let tabCount = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (!inQuotes && (ch === "\n" || ch === "\r")) {
      if (commaCount + semiCount + tabCount > 0) break;
      continue;
    }
    if (!inQuotes) {
      if (ch === ",") commaCount += 1;
      else if (ch === ";") semiCount += 1;
      else if (ch === "\t") tabCount += 1;
    }
  }

  if (commaCount > 0 && commaCount >= semiCount && commaCount >= tabCount) {
    return ",";
  }
  if (semiCount > commaCount && semiCount >= tabCount) return ";";
  if (tabCount > commaCount && tabCount > semiCount) return "\t";
  return ",";
}

/**
 * Parses UTF-8 CSV content (including Excel BOM, quoted commas/newlines,
 * semicolon-delimited Excel exports, and Arabic/Unicode text).
 */
export function parseCsvText(rawText: string): ParsedCsvData {
  const text = rawText.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(text);
  const matrix: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentCell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      currentRow.push(currentCell);
      currentCell = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(currentCell);
      matrix.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else if (ch === "\n") {
      currentRow.push(currentCell);
      matrix.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    matrix.push(currentRow);
  }

  const nonEmptyRows = matrix.filter((row) =>
    row.some((cell) => cell.trim().length > 0),
  );

  if (nonEmptyRows.length === 0) {
    return { headers: [], rows: [] };
  }

  const rawHeaders = nonEmptyRows[0].map((h, idx) => {
    const trimmed = h.trim();
    return trimmed || `Column ${idx + 1}`;
  });

  // Deduplicate identical header names safely
  const seenCounts = new Map<string, number>();
  const headers = rawHeaders.map((header) => {
    const count = seenCounts.get(header) ?? 0;
    seenCounts.set(header, count + 1);
    return count === 0 ? header : `${header} (${count + 1})`;
  });

  const rows = nonEmptyRows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = (cells[idx] ?? "").trim();
    });
    return record;
  });

  return { headers, rows };
}

export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    date: "",
    status: "",
    internalNotes: "",
  };

  const usedHeaders = new Set<string>();
  const normalizedHeaders = headers.map((h) => ({
    original: h,
    normalized: h.trim().toLowerCase().replace(/[_-]+/g, " "),
  }));

  // First pass: exact alias matches
  (Object.keys(HEADER_ALIASES) as CsvFieldKey[]).forEach((field) => {
    const aliases = HEADER_ALIASES[field];
    const match = normalizedHeaders.find(
      (h) => !usedHeaders.has(h.original) && aliases.includes(h.normalized),
    );
    if (match) {
      mapping[field] = match.original;
      usedHeaders.add(match.original);
    }
  });

  // Second pass: partial contains matches for any unmapped fields
  (Object.keys(HEADER_ALIASES) as CsvFieldKey[]).forEach((field) => {
    if (mapping[field]) return;
    const aliases = HEADER_ALIASES[field];
    const match = normalizedHeaders.find(
      (h) =>
        !usedHeaders.has(h.original) &&
        aliases.some(
          (alias) =>
            h.normalized.includes(alias) || alias.includes(h.normalized),
        ),
    );
    if (match) {
      mapping[field] = match.original;
      usedHeaders.add(match.original);
    }
  });

  return mapping;
}

export function parseImportDate(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Support YYYY-MM-DD cleanly without timezone off-by-one surprises
  const isoDateOnly = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (isoDateOnly) {
    const year = Number(isoDateOnly[1]);
    const month = Number(isoDateOnly[2]) - 1;
    const day = Number(isoDateOnly[3]);
    const d = new Date(year, month, day, 12, 0, 0);
    if (
      d.getFullYear() === year &&
      d.getMonth() === month &&
      d.getDate() === day
    ) {
      return d;
    }
    return null;
  }

  // Support DD/MM/YYYY or MM/DD/YYYY safely
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    const month = (p1 > 12 ? p2 : p1) - 1;
    const day = p1 > 12 ? p1 : p2;
    const d = new Date(year, month, day, 12, 0, 0);
    if (
      d.getFullYear() === year &&
      d.getMonth() === month &&
      d.getDate() === day
    ) {
      return d;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const yr = parsed.getFullYear();
  if (yr < 1990 || yr > 2100) return null;
  return parsed;
}

export function normalizeImportStatus(raw: string): {
  status: SubmissionStatus;
  usedFallback: boolean;
} {
  const cleaned = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (!cleaned) {
    return { status: "new", usedFallback: false };
  }
  if (
    cleaned === "new" ||
    cleaned === "contacted" ||
    cleaned === "in_progress" ||
    cleaned === "converted" ||
    cleaned === "lost"
  ) {
    return { status: cleaned, usedFallback: false };
  }
  return { status: "new", usedFallback: true };
}

export function buildCsvImportPreview(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  existingSubmissions: ContactSubmission[],
): CsvPreviewSummary {
  const existingEmailSet = new Set(
    existingSubmissions
      .map((s) => normalizeEmail(s.email))
      .filter((e) => e.length > 0),
  );
  const seenCsvEmails = new Set<string>();

  const validatedRows: ValidatedCsvRow[] = rows.map((rawRow, index) => {
    const rowNumber = index + 2;
    const name = mapping.name
      ? (rawRow[mapping.name] ?? "").trim().replace(/\s+/g, " ")
      : "";
    const company = mapping.company
      ? (rawRow[mapping.company] ?? "").trim()
      : "";
    const emailRaw = mapping.email ? (rawRow[mapping.email] ?? "").trim() : "";
    const emailCheck = validateEmail(emailRaw);
    const normalizedEmailValue = emailCheck.normalized;
    const phoneRaw = mapping.phone ? (rawRow[mapping.phone] ?? "").trim() : "";
    const phoneCheck = validatePhone(phoneRaw, { required: false });
    const message = mapping.message
      ? (rawRow[mapping.message] ?? "").trim()
      : "";
    const rawDate = mapping.date ? (rawRow[mapping.date] ?? "").trim() : "";
    const rawStatus = mapping.status
      ? (rawRow[mapping.status] ?? "").trim()
      : "";
    const internalNotes = mapping.internalNotes
      ? (rawRow[mapping.internalNotes] ?? "").trim()
      : "";

    const validationErrors: string[] = [];
    const warnings: string[] = [];

    if (!name) {
      validationErrors.push("Missing required Name");
    } else if (name.length > 150) {
      validationErrors.push("Name exceeds 150 characters");
    }

    if (!emailRaw) {
      validationErrors.push("Missing required Email");
    } else if (!emailCheck.valid) {
      validationErrors.push("Invalid email format");
    }

    if (phoneRaw && !phoneCheck.valid) {
      validationErrors.push("Invalid phone number");
    }

    if (company.length > 150) {
      validationErrors.push("Company exceeds 150 characters");
    }
    if (message.length > 5000) {
      validationErrors.push("Message exceeds 5000 characters");
    }
    if (internalNotes.length > 5000) {
      validationErrors.push("Internal notes exceed 5000 characters");
    }

    const parsedDate = parseImportDate(rawDate);
    const usedFallbackDate = parsedDate === null;
    if (rawDate && !parsedDate) {
      warnings.push(`Invalid date "${rawDate}" -> using current timestamp`);
    } else if (!rawDate) {
      warnings.push("No date -> using current timestamp");
    }

    const statusResult = normalizeImportStatus(rawStatus);
    if (statusResult.usedFallback) {
      warnings.push(`Unsupported status "${rawStatus}" -> defaulting to "new"`);
    }

    let duplicateKind: DuplicateKind = "none";
    if (validationErrors.length === 0 && normalizedEmailValue) {
      if (existingEmailSet.has(normalizedEmailValue)) {
        duplicateKind = "existing";
      } else if (seenCsvEmails.has(normalizedEmailValue)) {
        duplicateKind = "in_file";
      }
      seenCsvEmails.add(normalizedEmailValue);
    }

    return {
      rowNumber,
      name,
      company,
      email: normalizedEmailValue || emailRaw,
      normalizedEmail: normalizedEmailValue,
      phone: phoneCheck.valid ? phoneCheck.normalized : phoneRaw,
      message,
      parsedDate,
      usedFallbackDate,
      rawDate,
      status: statusResult.status,
      rawStatus,
      usedFallbackStatus: statusResult.usedFallback,
      internalNotes,
      duplicateKind,
      isValid: validationErrors.length === 0,
      validationErrors,
      warnings,
    };
  });

  const validRows = validatedRows.filter((r) => r.isValid).length;
  const invalidRows = validatedRows.length - validRows;
  const existingDuplicateRows = validatedRows.filter(
    (r) => r.duplicateKind === "existing",
  ).length;
  const inFileDuplicateRows = validatedRows.filter(
    (r) => r.duplicateKind === "in_file",
  ).length;

  return {
    totalRows: validatedRows.length,
    validRows,
    invalidRows,
    duplicateRows: existingDuplicateRows + inFileDuplicateRows,
    existingDuplicateRows,
    inFileDuplicateRows,
    rows: validatedRows,
  };
}
