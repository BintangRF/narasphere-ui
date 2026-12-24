// Text normalisation shared by the numeric inputs.

/**
 * Convert other digit systems to ASCII: Arabic-Indic (٠-٩), Eastern
 * Arabic-Indic (۰-۹) and full-width (０-９, typed by CJK keyboards),
 * plus the Unicode minus sign (−) to "-".
 */
export function toAsciiDigits(text) {
  return String(text).replace(/[٠-٩۰-۹０-９−]/g, (ch) => {
    const c = ch.charCodeAt(0);
    if (c === 0x2212) return "-";
    if (c >= 0xff10) return String(c - 0xff10);
    if (c >= 0x06f0) return String(c - 0x06f0);
    return String(c - 0x0660);
  });
}
