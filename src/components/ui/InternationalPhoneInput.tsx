import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  DEFAULT_COUNTRY_ISO2,
  findCountryByDialPrefix,
  getCountryByIso2,
  PHONE_COUNTRIES,
  type PhoneCountry,
} from "@/lib/phoneCountries";
import { cn } from "@/lib/utils";
import { validatePhoneForCountry } from "@/lib/validation";

export interface InternationalPhoneValue {
  raw: string;
  normalized: string;
  valid: boolean;
  country: PhoneCountry;
  error?: string;
}

interface InternationalPhoneInputProps {
  id?: string;
  value: string;
  countryIso2?: string;
  disabled?: boolean;
  error?: string;
  onChange: (next: InternationalPhoneValue) => void;
}

/**
 * Inline SVG fallbacks for primary markets & offline environments when external
 * flag images are unavailable.
 */
function FallbackFlagSvg({ iso2 }: { iso2: string }) {
  switch (iso2) {
    case "EG":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="5.33" fill="#CE1126" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#000000" />
          <circle cx="12" cy="8" r="1.4" fill="#C09300" />
        </svg>
      );
    case "SA":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#006C35" />
          <rect x="6" y="10.5" width="12" height="1.4" rx="0.7" fill="#FFFFFF" />
          <rect x="7" y="5" width="10" height="3.2" rx="1" fill="#FFFFFF" opacity="0.9" />
        </svg>
      );
    case "AE":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect x="6" width="18" height="5.33" fill="#00732F" />
          <rect x="6" y="5.33" width="18" height="5.34" fill="#FFFFFF" />
          <rect x="6" y="10.67" width="18" height="5.33" fill="#000000" />
          <rect width="6.5" height="16" fill="#FF0000" />
        </svg>
      );
    case "GB":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.4" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.4" />
        </svg>
      );
    case "US":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="0" width="24" height="2.3" fill="#B22234" />
          <rect y="4.6" width="24" height="2.3" fill="#B22234" />
          <rect y="9.2" width="24" height="2.3" fill="#B22234" />
          <rect y="13.7" width="24" height="2.3" fill="#B22234" />
          <rect width="11" height="8.5" fill="#3C3B6E" />
        </svg>
      );
    case "KR":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="3.4" fill="#CD2E3A" />
          <path d="M8.6 8a3.4 3.4 0 0 0 6.8 0 1.7 1.7 0 0 1-3.4 0 1.7 1.7 0 0 0-3.4 0Z" fill="#0047A0" />
        </svg>
      );
    case "CN":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#DE2910" />
          <polygon points="5,2.5 5.8,4.9 8.2,4.9 6.2,6.3 7,8.7 5,7.2 3,8.7 3.8,6.3 1.8,4.9 4.2,4.9" fill="#FFDE00" />
        </svg>
      );
    case "BR":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="16" fill="#009C3B" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#FFDF00" />
          <circle cx="12" cy="8" r="3" fill="#002776" />
        </svg>
      );
    case "MX":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="8" height="16" fill="#006847" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="1.6" fill="#8B5A2B" />
        </svg>
      );
    case "ZA":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="8" fill="#E03C31" />
          <rect y="8" width="24" height="8" fill="#001489" />
          <path d="M0 0L10 8L0 16Z" fill="#000000" />
          <path d="M0 2L8 8L24 8M0 14L8 8" stroke="#007749" strokeWidth="2.8" fill="none" />
        </svg>
      );
    case "NG":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="8" height="16" fill="#008751" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#008751" />
        </svg>
      );
    case "KE":
      return (
        <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/80" aria-hidden="true">
          <rect width="24" height="4.5" fill="#000000" />
          <rect y="4.5" width="24" height="1" fill="#FFFFFF" />
          <rect y="5.5" width="24" height="5" fill="#BB0000" />
          <rect y="10.5" width="24" height="1" fill="#FFFFFF" />
          <rect y="11.5" width="24" height="4.5" fill="#006600" />
        </svg>
      );
    default:
      return (
        <span
          aria-hidden="true"
          className="inline-flex h-4 w-6 shrink-0 items-center justify-center rounded-[2px] border border-slate-300 bg-slate-100 text-[9px] font-bold text-[#08172E]"
        >
          {iso2}
        </span>
      );
  }
}

/**
 * Renders crisp country flags across all browsers and OSes (including Windows,
 * where emoji flags render as plain letters) using FlagCDN PNGs with an
 * automatic fallback to inline SVG / ISO badges if offline.
 */
function CountryFlag({ iso2, name }: { iso2: string; name: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [iso2]);

  if (imgFailed) {
    return <FallbackFlagSvg iso2={iso2} />;
  }

  const code = iso2.toLowerCase();
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      alt={`${name} flag`}
      width={24}
      height={16}
      loading="lazy"
      decoding="async"
      onError={() => setImgFailed(true)}
      className="h-4 w-6 shrink-0 rounded-[2px] border border-slate-200/90 object-cover"
    />
  );
}

export function InternationalPhoneInput({
  id = "contact-phone",
  value,
  countryIso2 = DEFAULT_COUNTRY_ISO2,
  disabled = false,
  error,
  onChange,
}: InternationalPhoneInputProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(
    () => getCountryByIso2(countryIso2),
    [countryIso2],
  );

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    const stripped = q.replace(/^\+/, "");
    return PHONE_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        (stripped.length > 0 && c.dialCode.slice(1).includes(stripped)),
    );
  }, [searchQuery]);

  useEffect(() => {
    if (!dropdownOpen) return;
    searchInputRef.current?.focus();

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
        setSearchQuery("");
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const emitChange = (nextRaw: string, nextCountry: PhoneCountry) => {
    const checked = validatePhoneForCountry(nextRaw, nextCountry);
    onChange({
      raw: nextRaw,
      normalized: checked.valid ? checked.normalized : nextRaw.trim(),
      valid: checked.valid,
      country: nextCountry,
      error: checked.error,
    });
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextRaw = e.target.value;

    // Auto-detect pasted/typed full international numbers (+82..., 0055...)
    const trimmed = nextRaw.trim();
    if (trimmed.startsWith("+") || trimmed.startsWith("00")) {
      const digits = trimmed.replace(/\D/g, "");
      const intlDigits = trimmed.startsWith("00") ? digits.slice(2) : digits;
      const detected = findCountryByDialPrefix(intlDigits);
      if (detected) {
        const dialDigits = detected.dialCode.slice(1);
        const remaining = intlDigits.slice(dialDigits.length);
        if (detected.iso2 !== selectedCountry.iso2 || remaining.length > 0) {
          emitChange(remaining, detected);
          return;
        }
      }
    }

    emitChange(nextRaw, selectedCountry);
  };

  const handleSelectCountry = (country: PhoneCountry) => {
    setDropdownOpen(false);
    setSearchQuery("");
    emitChange(value, country);
  };

  return (
    <div ref={containerRef} className="relative">
      <div
        className={cn(
          "flex h-10 w-full overflow-hidden rounded-md border bg-white shadow-sm transition-colors focus-within:ring-2 focus-within:ring-navy-800/30",
          error
            ? "border-red-400 focus-within:border-red-500"
            : "border-slate-200 focus-within:border-navy-800",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <button
          type="button"
          disabled={disabled}
          aria-label={`Selected country: ${selectedCountry.name} (${selectedCountry.iso2} ${selectedCountry.dialCode}). Change country`}
          aria-expanded={dropdownOpen}
          aria-haspopup="listbox"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="flex shrink-0 items-center gap-2 border-r border-slate-200 bg-slate-50/80 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 focus:outline-none"
        >
          <CountryFlag iso2={selectedCountry.iso2} name={selectedCountry.name} />
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {selectedCountry.iso2}
          </span>
          <span className="tabular-nums text-xs font-semibold text-[#08172E]">
            {selectedCountry.dialCode}
          </span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-slate-500 transition-transform",
              dropdownOpen && "rotate-180",
            )}
          />
        </button>

        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          disabled={disabled}
          value={value}
          onChange={handleInputChange}
          placeholder={selectedCountry.example}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full w-full min-w-0 bg-transparent px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      {dropdownOpen && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-full max-w-[400px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search country, ISO code, or dialing code"
                placeholder="Search country, ISO (KR, BR), or code (+82)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-full rounded border border-slate-200 bg-slate-50 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#08172E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <ul
            role="listbox"
            aria-label="Country calling codes"
            className="max-h-64 overflow-y-auto py-1"
          >
            {filteredCountries.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-slate-500">
                No matching countries found.
              </li>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = country.iso2 === selectedCountry.iso2;
                return (
                  <li key={country.iso2}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectCountry(country)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50",
                        isSelected && "bg-slate-100/80 font-semibold",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CountryFlag iso2={country.iso2} name={country.name} />
                        <span className="truncate text-slate-800">
                          {country.name}
                        </span>
                        <span className="shrink-0 text-[10px] font-medium uppercase text-slate-400">
                          {country.iso2}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="tabular-nums font-medium text-slate-600">
                          {country.dialCode}
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#08172E]" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
