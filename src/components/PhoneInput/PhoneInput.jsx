import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { ChevronDownIcon } from "../../lib/icons";
import { toAsciiDigits } from "../../lib/text";
import {
  bareInputClass,
  controlHeight,
  frameClass,
  nativeOptionClass,
  padL,
  padR,
} from "../../lib/styles";
import { useLabels, useLocale } from "../../lib/labels";

export const defaultCountries = [
  { code: "ID", name: "Indonesia", dial: "+62" },
  { code: "MY", name: "Malaysia", dial: "+60" },
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "TH", name: "Thailand", dial: "+66" },
  { code: "PH", name: "Philippines", dial: "+63" },
  { code: "VN", name: "Vietnam", dial: "+84" },
  { code: "BN", name: "Brunei", dial: "+673" },
  { code: "AU", name: "Australia", dial: "+61" },
  { code: "CN", name: "China", dial: "+86" },
  { code: "HK", name: "Hong Kong", dial: "+852" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "JP", name: "Japan", dial: "+81" },
  { code: "KR", name: "South Korea", dial: "+82" },
  { code: "TW", name: "Taiwan", dial: "+886" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "DE", name: "Germany", dial: "+49" },
  { code: "FR", name: "France", dial: "+33" },
  { code: "NL", name: "Netherlands", dial: "+31" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "US", name: "United States", dial: "+1" },
];

/**
 * Split "+628123..." into { country, national } using the longest matching
 * dial code. When several countries share it (US / CA "+1"), `preferred`
 * wins if it is one of them.
 */
function splitNumber(value, countries, preferred) {
  if (!value) return { country: preferred, national: "" };
  const matches = countries.filter((c) => value.startsWith(c.dial));
  if (!matches.length)
    return { country: preferred, national: value.replace(/\D/g, "") };
  const longest = Math.max(...matches.map((c) => c.dial.length));
  const best = matches.filter((c) => c.dial.length === longest);
  const match = best.find((c) => c.code === preferred?.code) ?? best[0];
  return {
    country: match,
    national: value.slice(match.dial.length).replace(/\D/g, ""),
  };
}

/** E.164 allows 15 digits in total, country code included. */
const maxNational = (country) => Math.max(1, 15 - (country.dial.length - 1));

/**
 * Phone number with country code. Value is an E.164 string, e.g. "+6281234567890"
 * ("" when empty). A leading 0 is dropped automatically (0812… → +62812…).
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: data-invalid and data-disabled on root and
 * frame; data-disabled on country.
 */
const PhoneInput = /* @__PURE__ */ forwardRef(function PhoneInput(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    value,
    defaultValue = "",
    onChange,
    onBlur,
    name,
    defaultCountry = "ID",
    countries = defaultCountries,
    placeholder = "812 3456 7890",
    countryLabel,
    disabled,
    id,
    className,
    wrapperClassName,

    color,
    ...rest
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const t = useLabels(
    "PhoneInput",
    { countryLabel: "Country code" },
    { countryLabel },
  );
  // The default list is in English; a locale set for the app names it anew.
  const locale = useLocale();
  const regions = useMemo(
    () =>
      locale && countries === defaultCountries
        ? new Intl.DisplayNames([locale], { type: "region" })
        : null,
    [locale, countries],
  );
  const fallback =
    countries.find((c) => c.code === defaultCountry) ?? countries[0];
  const initial = splitNumber(value ?? defaultValue, countries, fallback);
  const [country, setCountry] = useState(initial.country);
  const [national, setNational] = useState(initial.national);
  // "+6" while the user is still typing a country code: shown, not emitted.
  const [draft, setDraft] = useState(null);
  const lastEmitted = useRef(value ?? defaultValue ?? "");
  const wasControlled = useRef(value !== undefined);
  if (value !== undefined) wasControlled.current = true;

  // Sync when the value changes from outside (reset(), setValue()).
  // Once controlled, `undefined` (reset without a default) means empty.
  useEffect(() => {
    if (!wasControlled.current) return;
    const v = value ?? "";
    if (v === lastEmitted.current) return;
    const next = splitNumber(v, countries, country);
    lastEmitted.current = v;
    setDraft(null);
    setCountry(next.country);
    setNational(next.national);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function emit(c, digits) {
    const full = digits ? `${c.dial}${digits}` : "";
    lastEmitted.current = full;
    onChange?.(full);
  }

  /** "+<digits>": switch to the matching country, or keep it as a draft until one matches. */
  function applyInternational(digits) {
    const full = `+${digits}`;
    if (!countries.some((c) => full.startsWith(c.dial))) {
      setDraft(full);
      setNational("");
      emit(country, "");
      return;
    }
    const next = splitNumber(full, countries, country);
    const nat = next.national
      .replace(/^0+/, "")
      .slice(0, maxNational(next.country));
    setDraft(null);
    setCountry(next.country);
    setNational(nat);
    emit(next.country, nat);
  }

  function handleChange(e) {
    const raw = toAsciiDigits(e.target.value).trim();
    const digits = raw.replace(/\D/g, "");
    // "+62 812…" typed, pasted or autofilled.
    if (raw.startsWith("+")) return applyInternational(digits);
    const pastedIntoEmpty = !national && !draft && digits.length >= 6;
    // "0062 812…": 00 is the international call prefix.
    if (pastedIntoEmpty && digits.startsWith("00"))
      return applyInternational(digits.slice(2));
    // "62812…" pasted without "+": the selected country's code followed by a
    // full-length number (at least 8 digits) is read as international.
    const dialDigits = country.dial.slice(1);
    if (
      pastedIntoEmpty &&
      digits.startsWith(dialDigits) &&
      digits.length - dialDigits.length >= 8
    ) {
      return applyInternational(digits);
    }
    const nat = digits.replace(/^0+/, "").slice(0, maxNational(country));
    setDraft(null);
    setNational(nat);
    emit(country, nat);
  }

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          frameClass({ error, disabled }),
          controlHeight,
          className,
        )}
      >
        <span
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "relative flex shrink-0 items-center gap-1 self-stretch text-(--ui-fg-label)",
            padL,
            "pr-2",
          )}
        >
          <span className="text-xs font-semibold text-(--ui-fg-muted)">
            {country.code}
          </span>
          <span className="tabular-nums">{country.dial}</span>
          <ChevronDownIcon className="size-3.5 text-(--ui-fg-subtle)" />
          <select
            aria-label={t.countryLabel}
            disabled={disabled}
            value={country.code}
            onChange={(e) => {
              const c =
                countries.find((x) => x.code === e.target.value) ?? fallback;
              const nat = national.slice(0, maxNational(c));
              setDraft(null);
              setCountry(c);
              setNational(nat);
              emit(c, nat);
            }}
            className={cn(
              "absolute inset-0 m-0 cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed",
              nativeOptionClass,
            )}
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {regions?.of(c.code) ?? c.name} ({c.dial})
              </option>
            ))}
          </select>
        </span>
        <span
          aria-hidden="true"
          className="max-sm:h-4 w-[0.0625rem] shrink-0 bg-(--ui-bg-strong) sm:h-5"
        />
        <input
          ref={ref}
          id={fieldId}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={disabled}
          placeholder={placeholder}
          value={draft ?? national}
          {...rest}
          onChange={handleChange}
          onBlur={onBlur}
          {...controlA11y({ descId, error, required })}
          className={cn(bareInputClass, "pl-2 tabular-nums", padR)}
        />
      </div>
      {name && (
        <input
          type="hidden"
          name={name}
          value={national ? `${country.dial}${national}` : ""}
        />
      )}
    </Field>
  );
});

export default PhoneInput;
