import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export const CONTACT_SUBMISSIONS_COLLECTION = "contactSubmissions";
const FIRESTORE_SAFE_BATCH_SIZE = 400;

export type SubmissionStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "converted"
  | "lost";

export const STATUS_OPTIONS: {
  value: SubmissionStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    value: "new",
    label: "New",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-800",
  },
  {
    value: "contacted",
    label: "Contacted",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
  {
    value: "in_progress",
    label: "In Progress",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    value: "converted",
    label: "Converted",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    value: "lost",
    label: "Lost",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
];

export function getStatusMeta(status: string) {
  return (
    STATUS_OPTIONS.find((item) => item.value === status) ?? STATUS_OPTIONS[0]
  );
}

export interface ContactSubmissionInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  status: SubmissionStatus;
  source: string;
  createdAt: Date | null;
  internalNotes: string;
  updatedAt: Date | null;
}

export interface ImportSubmissionRecord {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  status: SubmissionStatus;
  internalNotes: string;
  createdAt: Date | null;
}

export interface ImportBatchProgress {
  completedBatches: number;
  totalBatches: number;
  processedRows: number;
  totalRows: number;
}

export interface ImportBatchResult {
  importedCount: number;
  failedCount: number;
  errors: string[];
}

function toDateOrNull(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function normalizeStatus(raw: unknown): SubmissionStatus {
  if (
    raw === "new" ||
    raw === "contacted" ||
    raw === "in_progress" ||
    raw === "converted" ||
    raw === "lost"
  ) {
    return raw;
  }
  return "new";
}

/**
 * Saves a public contact form submission into Cloud Firestore `contactSubmissions`.
 */
export async function submitContactSubmission(
  input: ContactSubmissionInput,
): Promise<void> {
  if (!db) {
    throw new Error(
      "Firebase is not configured. Add your VITE_FIREBASE_* environment variables to .env.",
    );
  }

  await addDoc(collection(db, CONTACT_SUBMISSIONS_COLLECTION), {
    name: input.name.trim().replace(/\s+/g, " "),
    company: input.company.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    message: input.message.trim(),
    status: "new",
    source: "website",
    createdAt: serverTimestamp(),
  });
}

/**
 * Fetches all contact submissions once and sorts newest first in memory.
 * Safely defaults missing `phone` on older documents to `""`.
 */
export async function fetchContactSubmissions(): Promise<ContactSubmission[]> {
  if (!db) {
    throw new Error("Cloud Firestore is not configured.");
  }

  const snapshot = await getDocs(
    collection(db, CONTACT_SUBMISSIONS_COLLECTION),
  );

  const records: ContactSubmission[] = snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Record<string, unknown>;
    return {
      id: docSnap.id,
      name: typeof data.name === "string" ? data.name : "",
      company: typeof data.company === "string" ? data.company : "",
      email: typeof data.email === "string" ? data.email : "",
      phone: typeof data.phone === "string" ? data.phone : "",
      message: typeof data.message === "string" ? data.message : "",
      status: normalizeStatus(data.status),
      source: typeof data.source === "string" ? data.source : "website",
      createdAt: toDateOrNull(data.createdAt),
      internalNotes:
        typeof data.internalNotes === "string" ? data.internalNotes : "",
      updatedAt: toDateOrNull(data.updatedAt),
    };
  });

  records.sort((a, b) => {
    const timeA = a.createdAt ? a.createdAt.getTime() : 0;
    const timeB = b.createdAt ? b.createdAt.getTime() : 0;
    return timeB - timeA;
  });

  return records;
}

/**
 * Updates only CRM fields (`status`, `internalNotes`, `updatedAt`) without
 * touching customer-submitted fields.
 */
export async function updateSubmissionCrm(
  submissionId: string,
  updates: { status: SubmissionStatus; internalNotes: string },
): Promise<void> {
  if (!db) {
    throw new Error("Cloud Firestore is not configured.");
  }

  await updateDoc(doc(db, CONTACT_SUBMISSIONS_COLLECTION, submissionId), {
    status: updates.status,
    internalNotes: updates.internalNotes,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Imports historical contact submissions into `contactSubmissions` using
 * chunked Firestore batch writes (max 400 writes per batch) with source="import".
 */
export async function importContactSubmissionsBatch(
  records: ImportSubmissionRecord[],
  onProgress?: (progress: ImportBatchProgress) => void,
): Promise<ImportBatchResult> {
  if (!db) {
    throw new Error("Cloud Firestore is not configured.");
  }

  if (records.length === 0) {
    return { importedCount: 0, failedCount: 0, errors: [] };
  }

  const totalBatches = Math.ceil(records.length / FIRESTORE_SAFE_BATCH_SIZE);
  let importedCount = 0;
  let failedCount = 0;
  const errors: string[] = [];

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex += 1) {
    const start = batchIndex * FIRESTORE_SAFE_BATCH_SIZE;
    const chunk = records.slice(start, start + FIRESTORE_SAFE_BATCH_SIZE);
    const batch = writeBatch(db);
    const collectionRef = collection(db, CONTACT_SUBMISSIONS_COLLECTION);

    for (const record of chunk) {
      const docRef = doc(collectionRef);
      batch.set(docRef, {
        name: record.name.trim().replace(/\s+/g, " "),
        company: record.company.trim(),
        email: record.email.trim().toLowerCase(),
        phone: record.phone.trim(),
        message: record.message.trim(),
        status: record.status,
        source: "import",
        internalNotes: record.internalNotes.trim(),
        createdAt: record.createdAt
          ? Timestamp.fromDate(record.createdAt)
          : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
      importedCount += chunk.length;
    } catch (err) {
      failedCount += chunk.length;
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "permission-denied") {
        errors.push(
          `Batch ${batchIndex + 1} rejected by Firestore Security Rules (ensure the updated firestore.rules with source == 'import' for your Admin UID are published).`,
        );
      } else {
        errors.push(
          `Batch ${batchIndex + 1} failed: ${err instanceof Error ? err.message : "Unknown Firestore error"}`,
        );
      }
    }

    onProgress?.({
      completedBatches: batchIndex + 1,
      totalBatches,
      processedRows: Math.min(start + chunk.length, records.length),
      totalRows: records.length,
    });
  }

  return { importedCount, failedCount, errors };
}
