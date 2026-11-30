const DIGIT_PATTERN = /[0-9\u0660-\u0669\u06F0-\u06F9]/;
const NAME_PART_PATTERN = /^\p{L}[\p{L}'’-]*$/u;

const LOCAL_PART_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_PATTERN = /^(?:[a-z]{2,24}|xn--[a-z0-9]{2,})$/;

export const FULL_NAME_ERROR =
  "Please enter your full name (at least two names).";
export const EMAIL_ERROR = "Please enter a valid email address.";

export function normalizeFullName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/**
 * Validates that a name contains at least two legitimate name parts (supporting
 * Arabic, English, hyphens, and apostrophes) with no digits or special-only tokens.
 */
export function validateFullName(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeFullName(raw);

  if (!normalized || normalized.length > 150 || DIGIT_PATTERN.test(normalized)) {
    return { valid: false, normalized, error: FULL_NAME_ERROR };
  }

  const parts = normalized.split(" ").filter((p) => p.length > 0);
  if (parts.length < 2) {
    return { valid: false, normalized, error: FULL_NAME_ERROR };
  }

  const allPartsValid = parts.every((part) => {
    if (!NAME_PART_PATTERN.test(part)) return false;
    // Reject trailing hyphen/apostrophe alone (e.g., "Ahmed-")
    if (part.endsWith("-") || part.endsWith("'") || part.endsWith("’")) {
      return false;
    }
    return true;
  });

  if (!allPartsValid) {
    return { valid: false, normalized, error: FULL_NAME_ERROR };
  }

  return { valid: true, normalized };
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * Strict email syntax validation:
 * - No spaces anywhere
 * - Exactly one @ symbol
 * - Non-empty local part without leading/trailing/consecutive dots
 * - Valid domain labels with a real domain extension (TLD)
 */
export function validateEmail(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeEmail(raw);

  if (
    !normalized ||
    normalized.length > 254 ||
    /\s/.test(normalized) ||
    normalized.includes("..")
  ) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  const atParts = normalized.split("@");
  if (atParts.length !== 2) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  const [local, domain] = atParts;
  if (
    !local ||
    local.length > 64 ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    !LOCAL_PART_PATTERN.test(local)
  ) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  if (
    !domain ||
    domain.length > 253 ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    !domain.includes(".")
  ) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  const allLabelsValid = labels.every((label) =>
    DOMAIN_LABEL_PATTERN.test(label),
  );
  const tld = labels[labels.length - 1];
  if (!allLabelsValid || !TLD_PATTERN.test(tld)) {
    return { valid: false, normalized, error: EMAIL_ERROR };
  }

  return { valid: true, normalized };
}

