import {
  findCountryByDialPrefix,
  getCountryByIso2,
  type PhoneCountry,
} from "@/lib/phoneCountries";

const DIGIT_PATTERN = /[0-9\u0660-\u0669\u06F0-\u06F9]/;
const NAME_PART_PATTERN = /^\p{L}[\p{L}'’-]*$/u;

const LOCAL_PART_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_PATTERN = /^(?:[a-z]{2,24}|xn--[a-z0-9]{2,})$/;

const PHONE_ALLOWED_CHARS_PATTERN = /^\+?[\d\s\-().]+$/;

export const FULL_NAME_ERROR =
  "Please enter your full name (at least two names).";
export const EMAIL_ERROR = "Please enter a valid email address.";
export const PHONE_REQUIRED_ERROR = "Please enter your phone number.";
export const PHONE_INVALID_ERROR =
  "Please enter a valid phone number for the selected country.";
export const MESSAGE_MAX_LENGTH = 5000;
export const MESSAGE_LENGTH_ERROR =
  "Message cannot exceed 5000 characters.";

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

export function validateMessage(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = raw.trim();
  if (normalized.length > MESSAGE_MAX_LENGTH) {
    return { valid: false, normalized, error: MESSAGE_LENGTH_ERROR };
  }
  return { valid: true, normalized };
}

/**
 * Validates a national or full international input against the currently
 * selected country's numbering plan and normalizes valid numbers to E.164.
 */
export function validatePhoneForCountry(
  rawInput: string,
  country: PhoneCountry,
): {
  valid: boolean;
  normalized: string;
  nationalDigits: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: "",
      nationalDigits: "",
      error: PHONE_REQUIRED_ERROR,
    };
  }

  if (!PHONE_ALLOWED_CHARS_PATTERN.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      nationalDigits: "",
      error: `Please enter numbers only (${country.hint}).`,
    };
  }

  const openParens = (trimmed.match(/\(/g) ?? []).length;
  const closeParens = (trimmed.match(/\)/g) ?? []).length;
  if (openParens !== closeParens || /\(\s*\)/.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      nationalDigits: "",
      error: `Please enter a valid ${country.name} phone number (${country.hint}).`,
    };
  }

  const allDigits = trimmed.replace(/\D/g, "");
  if (!allDigits || /^0+$/.test(allDigits)) {
    return {
      valid: false,
      normalized: trimmed,
      nationalDigits: "",
      error: `Please enter a valid ${country.name} phone number (${country.hint}).`,
    };
  }

  const dialDigits = country.dialCode.slice(1);
  let national = allDigits;

  if (trimmed.startsWith("+")) {
    if (!allDigits.startsWith(dialDigits)) {
      return {
        valid: false,
        normalized: trimmed,
        nationalDigits: allDigits,
        error: `This number does not match ${country.name} (${country.dialCode}). Switch country or remove the prefix.`,
      };
    }
    national = allDigits.slice(dialDigits.length);
  } else if (trimmed.startsWith("00")) {
    const without00 = allDigits.slice(2);
    if (!without00.startsWith(dialDigits)) {
      return {
        valid: false,
        normalized: trimmed,
        nationalDigits: without00,
        error: `This number does not match ${country.name} (${country.dialCode}). Switch country or remove the prefix.`,
      };
    }
    national = without00.slice(dialDigits.length);
  } else if (
    country.iso2 === "EG" &&
    /^20(?:1[0125]\d{8}|[2-9]\d{7,8})$/.test(allDigits)
  ) {
    national = allDigits.slice(2);
  } else if (
    country.iso2 !== "EG" &&
    allDigits.startsWith(dialDigits) &&
    country.nationalPattern.test(allDigits.slice(dialDigits.length))
  ) {
    national = allDigits.slice(dialDigits.length);
  }

  if (country.stripLeadingZero && national.startsWith("0")) {
    national = national.slice(1);
  }

  const e164 = `${country.dialCode}${national}`;
  if (
    !country.nationalPattern.test(national) ||
    !/^\+[1-9]\d{6,14}$/.test(e164) ||
    /^(\d)\1{6,}$/.test(national)
  ) {
    return {
      valid: false,
      normalized: e164,
      nationalDigits: national,
      error: `Invalid ${country.name} number. ${country.hint}.`,
    };
  }

  return {
    valid: true,
    normalized: e164,
    nationalDigits: national,
  };
}

/**
 * Validates and normalizes standalone phone strings (e.g. from CSV import or
 * historical records), matching known country numbering plans first and
 * supporting valid ITU-T E.164 numbers globally.
 */
export function validatePhone(
  raw: string,
  options: { required?: boolean } = { required: true },
): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const required = options.required ?? true;
  const trimmed = raw.trim();

  if (!trimmed) {
    if (!required) {
      return { valid: true, normalized: "" };
    }
    return { valid: false, normalized: "", error: PHONE_REQUIRED_ERROR };
  }

  if (!PHONE_ALLOWED_CHARS_PATTERN.test(trimmed)) {
    return { valid: false, normalized: trimmed, error: PHONE_INVALID_ERROR };
  }

  const openParens = (trimmed.match(/\(/g) ?? []).length;
  const closeParens = (trimmed.match(/\)/g) ?? []).length;
  if (openParens !== closeParens || /\(\s*\)/.test(trimmed)) {
    return { valid: false, normalized: trimmed, error: PHONE_INVALID_ERROR };
  }

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (!digitsOnly || /^0+$/.test(digitsOnly)) {
    return { valid: false, normalized: trimmed, error: PHONE_INVALID_ERROR };
  }

  let internationalDigits = digitsOnly;
  let hasPrefix = trimmed.startsWith("+");
  if (!hasPrefix && trimmed.startsWith("00")) {
    internationalDigits = digitsOnly.slice(2);
    hasPrefix = true;
  }

  if (hasPrefix) {
    const matchedCountry = findCountryByDialPrefix(internationalDigits);
    if (matchedCountry) {
      const checked = validatePhoneForCountry(
        `+${internationalDigits}`,
        matchedCountry,
      );
      return {
        valid: checked.valid,
        normalized: checked.valid ? checked.normalized : trimmed,
        error: checked.error,
      };
    }

    // Fallback for valid unlisted E.164 countries
    if (/^[1-9]\d{6,14}$/.test(internationalDigits)) {
      return { valid: true, normalized: `+${internationalDigits}` };
    }

    return { valid: false, normalized: trimmed, error: PHONE_INVALID_ERROR };
  }

  // Local Egyptian number (01x... or 02...)
  const egypt = getCountryByIso2("EG");
  const egCheck = validatePhoneForCountry(trimmed, egypt);
  if (egCheck.valid) {
    return { valid: true, normalized: egCheck.normalized };
  }

  return { valid: false, normalized: trimmed, error: PHONE_INVALID_ERROR };
}

export function getPhoneActionLinks(rawPhone: string): {
  display: string;
  telHref: string;
  whatsappHref: string;
} | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;

  const checked = validatePhone(trimmed, { required: false });
  if (!checked.valid || !checked.normalized) {
    return null;
  }

  const digits = checked.normalized.replace(/\D/g, "");
  if (digits.length < 7) return null;

  return {
    display: checked.normalized,
    telHref: `tel:${checked.normalized}`,
    whatsappHref: `https://wa.me/${digits}`,
  };
}
