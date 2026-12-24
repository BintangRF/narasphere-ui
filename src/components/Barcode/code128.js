// Code 128, the barcode on shipping labels and invoices, with no React. Tested
// in scripts/barcode.test.mjs.

// The 106 symbols: the widths of bar, space, bar, space, bar, space (11 modules
// in all). 103 to 105 are the three starts (A, B, C).
const PATTERNS = [
  "212222",
  "222122",
  "222221",
  "121223",
  "121322",
  "131222",
  "122213",
  "122312",
  "132212",
  "221213",
  "221312",
  "231212",
  "112232",
  "122132",
  "122231",
  "113222",
  "123122",
  "123221",
  "223211",
  "221132",
  "221231",
  "213212",
  "223112",
  "312131",
  "311222",
  "321122",
  "321221",
  "312212",
  "322112",
  "322211",
  "212123",
  "212321",
  "232121",
  "111323",
  "131123",
  "131321",
  "112313",
  "132113",
  "132311",
  "211313",
  "231113",
  "231311",
  "112133",
  "112331",
  "132131",
  "113123",
  "113321",
  "133121",
  "313121",
  "211331",
  "231131",
  "213113",
  "213311",
  "213131",
  "311123",
  "311321",
  "331121",
  "312113",
  "312311",
  "332111",
  "314111",
  "221411",
  "431111",
  "111224",
  "111422",
  "121124",
  "121421",
  "141122",
  "141221",
  "112214",
  "112412",
  "122114",
  "122411",
  "142112",
  "142211",
  "241211",
  "221114",
  "413111",
  "241112",
  "134111",
  "111242",
  "121142",
  "121241",
  "114212",
  "124112",
  "124211",
  "411212",
  "421112",
  "421211",
  "212141",
  "214121",
  "412121",
  "111143",
  "111341",
  "131141",
  "114113",
  "114311",
  "411113",
  "411311",
  "113141",
  "114131",
  "311141",
  "411131",
  "211412",
  "211214",
  "211232",
];
// The stop symbol has a last bar: 7 elements, 13 modules.
const STOP_PATTERN = "2331112";

export const PATTERN_TABLE = PATTERNS;
export const STOP = 106;
const START_A = 103;
const START_B = 104;
const START_C = 105;
const CODE_A = 101;
const CODE_B = 100;
const CODE_C = 99;

const isDigit = (c) => c >= 48 && c <= 57;
// How many digits in a row start at `i`.
function digitRun(codes, i) {
  let n = 0;
  while (i + n < codes.length && isDigit(codes[i + n])) n++;
  return n;
}

/**
 * The symbol values of `text` (start, data, check, stop), or null when the text
 * is empty or has a character outside ASCII (Code 128 has no more than that).
 * It picks the shortest of the three sets: C takes two digits in one symbol,
 * B has letters and signs, A has the control characters.
 */
export function encode128(text) {
  const s = String(text ?? "");
  if (s === "") return null;
  const codes = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c > 127) return null;
    codes.push(c);
  }

  const out = [];
  let set = null; // "A", "B" or "C"
  let i = 0;
  const startRun = digitRun(codes, 0);
  // Start in C for four digits or more, or when the whole text is two digits.
  if (startRun >= 4 || (startRun === 2 && codes.length === 2)) {
    set = "C";
    out.push(START_C);
  } else if (codes[0] < 32) {
    set = "A";
    out.push(START_A);
  } else {
    set = "B";
    out.push(START_B);
  }

  while (i < codes.length) {
    const run = digitRun(codes, i);
    if (set === "C") {
      if (run >= 2) {
        out.push(Number(String.fromCharCode(codes[i], codes[i + 1])));
        i += 2;
        continue;
      }
      // One digit or another character left: leave C.
      set = codes[i] < 32 ? "A" : "B";
      out.push(set === "A" ? CODE_A : CODE_B);
      continue;
    }
    if (run >= 4) {
      // Go to C; an odd run puts its first digit in the set we are in.
      if (run % 2 === 1) {
        out.push(codes[i] - 32);
        i++;
      }
      set = "C";
      out.push(CODE_C);
      continue;
    }
    const c = codes[i];
    if (set === "B" && c < 32) {
      set = "A";
      out.push(CODE_A);
    } else if (set === "A" && c >= 96) {
      set = "B";
      out.push(CODE_B);
    }
    out.push(set === "A" ? (c < 32 ? c + 64 : c - 32) : c - 32);
    i++;
  }

  let sum = out[0];
  for (let k = 1; k < out.length; k++) sum += out[k] * k;
  out.push(sum % 103);
  out.push(STOP);
  return out;
}

/** The widths (bar, space, bar...) of a list of symbol values, in modules. */
export function toWidths(values) {
  const widths = [];
  for (const v of values) {
    const p = v === STOP ? STOP_PATTERN : PATTERNS[v];
    for (const ch of p) widths.push(Number(ch));
  }
  return widths;
}

/**
 * Where each bar is: `{ bars: [[x, width], ...], modules }`, with `quiet`
 * empty modules on each side (a scanner needs them; 10 is the rule).
 */
export function layout(text, quiet = 10) {
  const values = encode128(text);
  if (!values) return null;
  const widths = toWidths(values);
  const bars = [];
  let x = quiet;
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars.push([x, w]);
    x += w;
  });
  return { bars, modules: x + quiet, values };
}
