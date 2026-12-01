import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  autoDetectColumnMapping,
  buildCsvImportPreview,
  parseCsvText,
  type ColumnMapping,
  type CsvFieldKey,
  type ParsedCsvData,
} from "@/lib/csvImport";
import {
  getStatusMeta,
  importContactSubmissionsBatch,
  type ContactSubmission,
  type ImportBatchProgress,
  type ImportBatchResult,
} from "@/lib/firestore";
import { cn } from "@/lib/utils";

interface ImportCsvModalProps {
  open: boolean;
  onClose: () => void;
  existingSubmissions: ContactSubmission[];
  onImportComplete: () => Promise<void>;
  onToast: (type: "success" | "error", message: string) => void;
}

type ImportStep = "upload" | "mapping" | "preview" | "importing" | "summary";

const FIELD_DEFINITIONS: {
  key: CsvFieldKey;
  label: string;
  required: boolean;
  helper: string;
}[] = [
  { key: "name", label: "Name", required: true, helper: "Customer full name" },
  {
    key: "email",
    label: "Email",
    required: true,
    helper: "Used for validation and duplicate detection",
  },
  {
    key: "phone",
    label: "Phone",
    required: false,
    helper: "Optional Egyptian or international phone number",
  },
  {
    key: "company",
    label: "Company",
    required: false,
    helper: "Optional organization name",
  },
  {
    key: "message",
    label: "Message",
    required: false,
    helper: "Original inquiry or context",
  },
  {
    key: "date",
    label: "Date",
    required: false,
    helper: "Historical date (defaults to now if missing/invalid)",
  },
  {
    key: "status",
    label: "Status",
    required: false,
    helper: "new, contacted, in_progress, converted, or lost",
  },
  {
    key: "internalNotes",
    label: "Internal Notes",
    required: false,
    helper: "Stored separately as CRM internal notes",
  },
];

export function ImportCsvModal({
  open,
  onClose,
  existingSubmissions,
  onImportComplete,
  onToast,
}: ImportCsvModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<ImportStep>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedCsv, setParsedCsv] = useState<ParsedCsvData | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    date: "",
    status: "",
    internalNotes: "",
  });

  const [duplicateStrategy, setDuplicateStrategy] = useState<
    "skip" | "import_anyway"
  >("skip");
  const [confirmDuplicates, setConfirmDuplicates] = useState(false);

  const [progress, setProgress] = useState<ImportBatchProgress | null>(null);
  const [finalSummary, setFinalSummary] = useState<{
    result: ImportBatchResult;
    skippedDuplicates: number;
    invalidRows: number;
  } | null>(null);

  const preview = useMemo(() => {
    if (!parsedCsv) return null;
    return buildCsvImportPreview(parsedCsv.rows, mapping, existingSubmissions);
  }, [parsedCsv, mapping, existingSubmissions]);

  const rowsToImport = useMemo(() => {
    if (!preview) return [];
    return preview.rows.filter((row) => {
      if (!row.isValid) return false;
      if (row.duplicateKind !== "none" && duplicateStrategy === "skip") {
        return false;
      }
      return true;
    });
  }, [preview, duplicateStrategy]);

  const skippedDuplicateCount = useMemo(() => {
    if (!preview || duplicateStrategy !== "skip") return 0;
    return preview.duplicateRows;
  }, [preview, duplicateStrategy]);

  if (!open) return null;

  const resetModalState = () => {
    setStep("upload");
    setSelectedFile(null);
    setParsedCsv(null);
    setParseError(null);
    setMapping({
      name: "",
      company: "",
      email: "",
      phone: "",
      message: "",
      date: "",
      status: "",
      internalNotes: "",
    });
    setDuplicateStrategy("skip");
    setConfirmDuplicates(false);
    setProgress(null);
    setFinalSummary(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (step === "importing") return;
    resetModalState();
    onClose();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseError(null);

    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      setParseError("Please select a valid .csv file.");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const text = new TextDecoder("utf-8").decode(buffer);
      const parsed = parseCsvText(text);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setParseError(
          "The selected CSV file is empty or contains no data rows.",
        );
        setSelectedFile(null);
        setParsedCsv(null);
        return;
      }

      setSelectedFile(file);
      setParsedCsv(parsed);
      setMapping(autoDetectColumnMapping(parsed.headers));
      setDuplicateStrategy("skip");
      setConfirmDuplicates(false);
    } catch {
      setParseError(
        "Unable to read the CSV file. Ensure it is UTF-8 encoded.",
      );
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setParsedCsv(null);
    setParseError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const canStartImport =
    Boolean(preview) &&
    rowsToImport.length > 0 &&
    (duplicateStrategy === "skip" ||
      preview?.duplicateRows === 0 ||
      confirmDuplicates);

  const handleConfirmImport = async () => {
    if (!preview || !canStartImport || step === "importing") return;

    setStep("importing");
    setProgress({
      completedBatches: 0,
      totalBatches: Math.max(1, Math.ceil(rowsToImport.length / 400)),
      processedRows: 0,
      totalRows: rowsToImport.length,
    });

    const records = rowsToImport.map((r) => ({
      name: r.name,
      company: r.company,
      email: r.email,
      phone: r.phone,
      message: r.message,
      status: r.status,
      internalNotes: r.internalNotes,
      createdAt: r.parsedDate,
    }));

    const result = await importContactSubmissionsBatch(records, (p) => {
      setProgress(p);
    });

    setFinalSummary({
      result,
      skippedDuplicates: skippedDuplicateCount,
      invalidRows: preview.invalidRows,
    });
    setStep("summary");

    if (result.importedCount > 0) {
      await onImportComplete();
    }

    if (result.failedCount === 0 && result.importedCount > 0) {
      onToast(
        "success",
        `Imported ${result.importedCount} ${result.importedCount === 1 ? "submission" : "submissions"} successfully`,
      );
    } else if (result.failedCount > 0 && result.importedCount > 0) {
      onToast(
        "error",
        `Partial import: ${result.importedCount} imported, ${result.failedCount} failed.`,
      );
    } else if (result.failedCount > 0) {
      onToast("error", "CSV import failed. Check summary details.");
    }
  };

  const stepIndex =
    step === "upload"
      ? 1
      : step === "mapping"
        ? 2
        : step === "preview"
          ? 3
          : step === "importing"
            ? 4
            : 5;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import Contact Submissions CSV"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B48327]">
              CSV Import — Step {stepIndex} of 5
            </p>
            <h3 className="font-display text-lg font-bold text-[#08172E]">
              Import Historical Contact Submissions
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close import modal"
            onClick={handleClose}
            disabled={step === "importing"}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-5 border-b border-slate-200 bg-slate-50/70 text-center text-[11px] font-semibold text-slate-500">
          {["1. Upload", "2. Map Columns", "3. Preview", "4. Import", "5. Summary"].map(
            (label, idx) => {
              const active = stepIndex === idx + 1;
              const completed = stepIndex > idx + 1;
              return (
                <div
                  key={label}
                  className={cn(
                    "border-b-2 py-2.5",
                    active
                      ? "border-[#08172E] text-[#08172E]"
                      : completed
                        ? "border-emerald-500 text-emerald-700"
                        : "border-transparent",
                  )}
                >
                  {label}
                </div>
              );
            },
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* STEP 1: UPLOAD */}
          {step === "upload" && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">
                Upload a UTF-8 <code>.csv</code> file containing historical
                leads or customer inquiries (supports English and Arabic text).
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-file-upload"
              />

              {!selectedFile ? (
                <label
                  htmlFor="csv-file-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center transition-colors hover:border-[#08172E]/50 hover:bg-slate-50"
                >
                  <Upload className="h-9 w-9 text-[#08172E]" />
                  <p className="mt-3 text-sm font-semibold text-[#08172E]">
                    Click to select a .csv file
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    UTF-8 encoded CSV • Required columns: Name, Email
                  </p>
                </label>
              ) : (
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#08172E] text-white">
                      <FileSpreadsheet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#08172E]">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB •{" "}
                        {parsedCsv?.rows.length ?? 0} data{" "}
                        {parsedCsv?.rows.length === 1 ? "row" : "rows"} detected
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace file
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveFile}
                      className="text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </Button>
                  </div>
                </div>
              )}

              {parseError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{parseError}</span>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: COLUMN MAPPING */}
          {step === "mapping" && parsedCsv && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">
                Match your CSV columns to KENZ CRM fields. Common column names
                were auto-detected and can be adjusted below.
              </p>

              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {FIELD_DEFINITIONS.map((field) => (
                  <div
                    key={field.key}
                    className="grid items-center gap-3 p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <div className="text-sm font-semibold text-[#08172E]">
                        {field.label}{" "}
                        {field.required ? (
                          <span className="text-red-600">*</span>
                        ) : (
                          <span className="text-xs font-normal text-slate-400">
                            (Optional)
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {field.helper}
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <select
                        aria-label={`Map column for ${field.label}`}
                        value={mapping[field.key]}
                        onChange={(e) =>
                          setMapping((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08172E]/25"
                      >
                        <option value="">— Not mapped —</option>
                        {parsedCsv.headers.map((header) => (
                          <option key={header} value={header}>
                            {header}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              {(!mapping.name || !mapping.email) && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    Please map both <strong>Name</strong> and{" "}
                    <strong>Email</strong> before previewing.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* STEP 3 & 4: PREVIEW & DUPLICATE STRATEGY */}
          {step === "preview" && preview && (
            <div className="space-y-5">
              {/* Summary Counters */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="text-xs text-slate-500">Total rows</div>
                  <div className="mt-1 font-display text-xl font-bold text-[#08172E]">
                    {preview.totalRows}
                  </div>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
                  <div className="text-xs text-emerald-700">Valid rows</div>
                  <div className="mt-1 font-display text-xl font-bold text-emerald-800">
                    {preview.validRows}
                  </div>
                </div>
                <div className="rounded-lg border border-red-200 bg-red-50/60 p-3.5">
                  <div className="text-xs text-red-700">Invalid rows</div>
                  <div className="mt-1 font-display text-xl font-bold text-red-800">
                    {preview.invalidRows}
                  </div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
                  <div className="text-xs text-amber-800">
                    Potential duplicates
                  </div>
                  <div className="mt-1 font-display text-xl font-bold text-amber-900">
                    {preview.duplicateRows}
                  </div>
                </div>
              </div>

              {/* Duplicate Detection Controls */}
              {preview.duplicateRows > 0 && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
                  <div className="flex items-start gap-2 font-semibold">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Detected {preview.duplicateRows} duplicate email{" "}
                      {preview.duplicateRows === 1 ? "record" : "records"} (
                      {preview.existingDuplicateRows} already in Firestore,{" "}
                      {preview.inFileDuplicateRows} repeated inside CSV).
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
                      <input
                        type="radio"
                        name="duplicateStrategy"
                        checked={duplicateStrategy === "skip"}
                        onChange={() => {
                          setDuplicateStrategy("skip");
                          setConfirmDuplicates(false);
                        }}
                      />
                      <span>Skip duplicates (Recommended)</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
                      <input
                        type="radio"
                        name="duplicateStrategy"
                        checked={duplicateStrategy === "import_anyway"}
                        onChange={() => setDuplicateStrategy("import_anyway")}
                      />
                      <span>Import duplicates anyway</span>
                    </label>
                  </div>

                  {duplicateStrategy === "import_anyway" && (
                    <label className="flex cursor-pointer items-center gap-2 rounded border border-amber-300 bg-white/80 px-3 py-2 font-medium text-amber-950">
                      <input
                        type="checkbox"
                        checked={confirmDuplicates}
                        onChange={(e) => setConfirmDuplicates(e.target.checked)}
                      />
                      <span>
                        I explicitly confirm importing duplicate email records
                        as new entries (existing submissions will not be
                        overwritten).
                      </span>
                    </label>
                  )}
                </div>
              )}

              {/* Preview Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-3 py-2.5">Row</th>
                      <th className="px-3 py-2.5">Name</th>
                      <th className="px-3 py-2.5">Company</th>
                      <th className="px-3 py-2.5">Email</th>
                      <th className="px-3 py-2.5">Phone</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Validation Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preview.rows.slice(0, 100).map((row) => {
                      const statusMeta = getStatusMeta(row.status);
                      return (
                        <tr key={row.rowNumber} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2.5 text-slate-400">
                            {row.rowNumber}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-[#08172E]">
                            {row.name || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {row.company || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {row.email || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {row.phone || "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            {row.parsedDate ? (
                              <span className="text-slate-700">
                                {row.parsedDate.toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            ) : (
                              <span className="inline-flex rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                                Now (fallback)
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex flex-col gap-1">
                              <span
                                className={cn(
                                  "inline-flex w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                                  statusMeta.badgeClass,
                                )}
                              >
                                {statusMeta.label}
                              </span>
                              {row.usedFallbackStatus && (
                                <span className="text-[10px] text-amber-700">
                                  Fallback from &ldquo;{row.rawStatus}&rdquo;
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            {!row.isValid ? (
                              <span className="font-medium text-red-700">
                                Invalid: {row.validationErrors.join(", ")}
                              </span>
                            ) : row.duplicateKind === "existing" ? (
                              <span className="font-medium text-amber-800">
                                Duplicate (exists in Firestore)
                              </span>
                            ) : row.duplicateKind === "in_file" ? (
                              <span className="font-medium text-amber-800">
                                Duplicate (in CSV)
                              </span>
                            ) : (
                              <span className="font-medium text-emerald-700">
                                Valid
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {preview.rows.length > 100 && (
                <p className="text-xs text-slate-500">
                  Showing first 100 of {preview.rows.length} rows in preview.
                  All {rowsToImport.length} selected valid rows will be imported.
                </p>
              )}
            </div>
          )}

          {/* STEP 4B: IMPORTING PROGRESS */}
          {step === "importing" && progress && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-[#08172E]" />
              <h4 className="mt-4 font-display text-lg font-bold text-[#08172E]">
                Importing Submissions to Firestore...
              </h4>
              <p className="mt-1 text-sm text-slate-600">
                Processed {progress.processedRows} of {progress.totalRows} rows
                (Batch {progress.completedBatches} of {progress.totalBatches})
              </p>
              <div className="mt-5 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[#08172E] transition-all duration-300"
                  style={{
                    width: `${Math.round((progress.processedRows / Math.max(1, progress.totalRows)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 5: FINAL IMPORT SUMMARY */}
          {step === "summary" && finalSummary && (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                {finalSummary.result.failedCount === 0 ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
                )}
                <div>
                  <h4 className="font-display text-base font-bold text-[#08172E]">
                    {finalSummary.result.failedCount === 0
                      ? "Import Completed"
                      : "Import Completed with Failures"}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    All imported records were added with{" "}
                    <code>source: &ldquo;import&rdquo;</code> into{" "}
                    <code>contactSubmissions</code>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="text-xs text-emerald-700">
                    Successfully imported
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold text-emerald-800">
                    {finalSummary.result.importedCount}
                  </div>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
                  <div className="text-xs text-amber-800">
                    Skipped duplicates
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold text-amber-900">
                    {finalSummary.skippedDuplicates}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs text-slate-600">Invalid rows</div>
                  <div className="mt-1 font-display text-2xl font-bold text-slate-800">
                    {finalSummary.invalidRows}
                  </div>
                </div>
                <div className="rounded-lg border border-red-200 bg-red-50/60 p-4">
                  <div className="text-xs text-red-700">Failed rows</div>
                  <div className="mt-1 font-display text-2xl font-bold text-red-800">
                    {finalSummary.result.failedCount}
                  </div>
                </div>
              </div>

              {finalSummary.result.errors.length > 0 && (
                <div className="space-y-1.5 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
                  <p className="font-semibold">Batch Errors:</p>
                  {finalSummary.result.errors.map((err, i) => (
                    <p key={i}>{err}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-6 py-4">
          {step === "upload" && (
            <>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-[#08172E] hover:bg-[#0E264A]"
                disabled={!parsedCsv}
                onClick={() => setStep("mapping")}
              >
                <span>Next: Map Columns</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {step === "mapping" && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("upload")}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                className="bg-[#08172E] hover:bg-[#0E264A]"
                disabled={!mapping.name || !mapping.email}
                onClick={() => setStep("preview")}
              >
                <span>Next: Preview Import</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {step === "preview" && (
            <>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("mapping")}
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </Button>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
              <Button
                type="button"
                className="bg-[#08172E] hover:bg-[#0E264A]"
                disabled={!canStartImport}
                onClick={() => void handleConfirmImport()}
              >
                <span>
                  Confirm &amp; Import {rowsToImport.length}{" "}
                  {rowsToImport.length === 1 ? "Row" : "Rows"}
                </span>
              </Button>
            </>
          )}

          {step === "importing" && (
            <p className="text-xs text-slate-500">
              Please keep this window open until the batch import completes.
            </p>
          )}

          {step === "summary" && (
            <div className="ml-auto">
              <Button
                type="button"
                className="bg-[#08172E] hover:bg-[#0E264A]"
                onClick={handleClose}
              >
                Done
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

