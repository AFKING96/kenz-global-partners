import type { ContactSubmission } from "@/lib/firestore";

export type DateFilter = "all" | "today" | "7d" | "30d";

export interface SubmissionFilterParams {
  searchQuery: string;
  statusFilter: string;
  dateFilter: DateFilter;
  now?: Date;
}

/**
 * Filters the complete submissions dataset across name, company, email, phone,
 * status, and submission date.
 */
export function filterSubmissions(
  submissions: ContactSubmission[],
  params: SubmissionFilterParams,
): ContactSubmission[] {
  const normalizedQuery = params.searchQuery.trim().toLocaleLowerCase();
  const queryDigits = normalizedQuery.replace(/\D/g, "");
  const queryEgLocalDigits =
    queryDigits.startsWith("0") && queryDigits.length >= 4
      ? queryDigits.slice(1)
      : "";
  const now = params.now ?? new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();

  return submissions.filter((sub) => {
    if (normalizedQuery) {
      const nameMatch = sub.name
        .trim()
        .toLocaleLowerCase()
        .includes(normalizedQuery);
      const companyMatch = sub.company
        .trim()
        .toLocaleLowerCase()
        .includes(normalizedQuery);
      const emailMatch = sub.email
        .trim()
        .toLocaleLowerCase()
        .includes(normalizedQuery);

      const phoneLower = (sub.phone ?? "").trim().toLocaleLowerCase();
      const phoneDigits = phoneLower.replace(/\D/g, "");
      const phoneMatch =
        phoneLower.includes(normalizedQuery) ||
        (queryDigits.length >= 3 && phoneDigits.includes(queryDigits)) ||
        (queryEgLocalDigits.length >= 3 &&
          phoneDigits.includes(`20${queryEgLocalDigits}`));

      if (!nameMatch && !companyMatch && !emailMatch && !phoneMatch) {
        return false;
      }
    }

    if (params.statusFilter !== "all" && sub.status !== params.statusFilter) {
      return false;
    }

    if (params.dateFilter !== "all") {
      if (!sub.createdAt) return false;
      const ts = sub.createdAt.getTime();
      if (params.dateFilter === "today" && ts < startOfToday) return false;
      if (
        params.dateFilter === "7d" &&
        ts < now.getTime() - 7 * 24 * 60 * 60 * 1000
      ) {
        return false;
      }
      if (
        params.dateFilter === "30d" &&
        ts < now.getTime() - 30 * 24 * 60 * 60 * 1000
      ) {
        return false;
      }
    }

    return true;
  });
}

export function paginateSubmissions<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  pageItems: T[];
  currentPage: number;
  totalPages: number;
} {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    pageItems: items.slice(start, start + pageSize),
    currentPage: safePage,
    totalPages,
  };
}
