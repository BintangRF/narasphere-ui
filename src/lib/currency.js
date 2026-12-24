// Pure helpers for CurrencyInput and NumberInput: formatting and caret math.
import { toAsciiDigits } from "./text";

export function groupThousands(intDigits, separator) {
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/**
 * Numbers stay exact up to 15 significant digits (Number.MAX_SAFE_INTEGER has 16),
 * so the integer part is capped at 15 - decimals digits.
 */
export const maxIntegerDigits = (decimals) => Math.max(1, 15 - decimals);

/**
 * A number pasted in the "other" format, e.g. "1,234.56" into an input that
 * uses "." for thousands and "," for decimals. Only when both "." and "," are
 * present can we tell: the last one is the decimal separator.
 */
function normalizeForeignFormat(text, decimalSeparator, thousandSeparator) {
  const pair = decimalSeparator + thousandSeparator;
  if (pair !== ".," && pair !== ",.") return text;
  const lastDot = text.lastIndexOf(".");
  const lastComma = text.lastIndexOf(",");
  if (lastDot < 0 || lastComma < 0) return text;
  const foreignDecimal = lastDot > lastComma ? "." : ",";
  if (foreignDecimal === decimalSeparator) return text;
  return text.replace(/[.,]/g, (ch) =>
    ch === foreignDecimal ? decimalSeparator : thousandSeparator,
  );
}

/** Read whatever the user typed into { negative, intPart, fracPart, hasDecimal }. */
export function parseCurrencyText(
  rawText,
  { decimals, decimalSeparator, thousandSeparator, allowNegative },
) {
  const text = normalizeForeignFormat(
    toAsciiDigits(rawText),
    decimalSeparator,
    thousandSeparator,
  );
  const negative = Boolean(allowNegative) && text.trim().startsWith("-");
  let intPart = "";
  let fracPart = "";
  let hasDecimal = false;

  for (const ch of text) {
    if (ch >= "0" && ch <= "9") {
      if (hasDecimal) {
        if (fracPart.length < decimals) fracPart += ch;
      } else {
        intPart += ch;
      }
    } else if (ch === decimalSeparator && decimals > 0 && !hasDecimal) {
      hasDecimal = true;
    }
  }

  intPart = intPart
    .replace(/^0+(?=\d)/, "")
    .slice(0, maxIntegerDigits(decimals));
  if (hasDecimal && intPart === "") intPart = "0";
  return { negative, intPart, fracPart, hasDecimal };
}

export function partsToDisplay(parts, { thousandSeparator, decimalSeparator }) {
  const { negative, intPart, fracPart, hasDecimal } = parts;
  if (!intPart && !hasDecimal) return negative ? "-" : "";
  return (
    (negative ? "-" : "") +
    groupThousands(intPart, thousandSeparator) +
    (hasDecimal ? decimalSeparator + fracPart : "")
  );
}

export function partsToNumber({ negative, intPart, fracPart }) {
  if (!intPart && !fracPart) return null;
  const n = Number(
    `${negative ? "-" : ""}${intPart || "0"}.${fracPart || "0"}`,
  );
  return Number.isFinite(n) ? n : null;
}

/** Format a number for display, e.g. 1234.5 → "1,234.50" (decimals = 2). */
export function formatCurrency(
  value,
  { decimals = 0, thousandSeparator = ",", decimalSeparator = "." } = {},
) {
  if (value == null || Number.isNaN(Number(value))) return "";
  const n = Number(value);
  const fixed = Math.abs(n).toFixed(decimals);
  const [i, f] = fixed.split(".");
  return (
    (n < 0 && Number(fixed) !== 0 ? "-" : "") +
    groupThousands(i, thousandSeparator) +
    (f !== undefined ? decimalSeparator + f : "")
  );
}

/**
 * Like formatCurrency, but without padding: 1234.5 → "1,234.5", 4 → "4".
 * `decimals` is the most fraction digits shown; trailing zeros are dropped.
 */
export function formatNumber(
  value,
  { decimals = 0, thousandSeparator = ",", decimalSeparator = "." } = {},
) {
  if (value == null || Number.isNaN(Number(value))) return "";
  const n = Number(value);
  const fixed = Math.abs(n).toFixed(decimals);
  const [i, f] = fixed.split(".");
  const fraction = f?.replace(/0+$/, "");
  return (
    (n < 0 && Number(fixed) !== 0 ? "-" : "") +
    groupThousands(i, thousandSeparator) +
    (fraction ? decimalSeparator + fraction : "")
  );
}

const isSignificant = (ch, decimalSeparator) =>
  (ch >= "0" && ch <= "9") || ch === decimalSeparator || ch === "-";

/** How many digits / separators sit before the caret. */
export function countSignificant(text, caret, decimalSeparator) {
  let count = 0;
  for (let i = 0; i < caret && i < text.length; i++) {
    if (isSignificant(text[i], decimalSeparator)) count++;
  }
  return count;
}

/** Caret position in `text` right after the `count`-th significant character. */
export function caretFromCount(text, count, decimalSeparator) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (isSignificant(text[i], decimalSeparator)) {
      seen++;
      if (seen === count) return i + 1;
    }
  }
  return text.length;
}
