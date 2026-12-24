// A QR code encoder with no React and no library: the text in, a grid of
// modules out. Tested in scripts/qr.test.mjs (and read back once with an
// independent decoder, see the notes in docs). Versions 1 to 40, the four
// error correction levels, and the numeric, alphanumeric and byte modes.

/** The levels, from the weakest (about 7% of the code can be lost) to H (30%). */
export const LEVELS = ["L", "M", "Q", "H"];
const FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

// Error correction codewords per block, and the number of blocks, by version
// (index 0 is unused) for L, M, Q, H.
const ECC_PER_BLOCK = {
  L: [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30,
    28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
  M: [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26,
    26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
    28, 28, 28,
  ],
  Q: [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28,
    26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
  H: [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28,
    26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
};
const BLOCKS = {
  L: [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10,
    12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17,
    17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23,
    23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25,
    25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77,
    81,
  ],
};

const ALNUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";

/** The side of the grid of a version, in modules. */
export const sizeOf = (version) => version * 4 + 17;

/** How many modules of a version carry data (the rest is the fixed pattern). */
export function rawDataModules(version) {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (version >= 7) n -= 36;
  }
  return n;
}

/** How many data codewords (bytes, before the error correction) a version holds. */
export const dataCodewords = (version, level) =>
  Math.floor(rawDataModules(version) / 8) -
  ECC_PER_BLOCK[level][version] * BLOCKS[level][version];

// ---- the text as bits ----

const utf8 = (text) => [...new TextEncoder().encode(text)];

/** The mode that fits the whole text best: numeric, alphanumeric or byte. */
export function modeOf(text) {
  if (/^[0-9]*$/.test(text)) return "numeric";
  if ([...text].every((c) => ALNUM.includes(c))) return "alphanumeric";
  return "byte";
}

const countBits = (mode, version) => {
  const row = {
    numeric: [10, 12, 14],
    alphanumeric: [9, 11, 13],
    byte: [8, 16, 16],
  }[mode];
  return row[version <= 9 ? 0 : version <= 26 ? 1 : 2];
};

function appendBits(bits, value, length) {
  for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
}

function segmentBits(text, mode, version) {
  const bits = [];
  const modeBits = { numeric: 1, alphanumeric: 2, byte: 4 }[mode];
  appendBits(bits, modeBits, 4);
  if (mode === "byte") {
    const bytes = utf8(text);
    appendBits(bits, bytes.length, countBits(mode, version));
    for (const b of bytes) appendBits(bits, b, 8);
  } else if (mode === "numeric") {
    appendBits(bits, text.length, countBits(mode, version));
    for (let i = 0; i < text.length;) {
      const take = Math.min(3, text.length - i);
      appendBits(bits, Number(text.slice(i, i + take)), take * 3 + 1);
      i += take;
    }
  } else {
    appendBits(bits, text.length, countBits(mode, version));
    for (let i = 0; i < text.length; i += 2) {
      if (i + 1 < text.length) {
        appendBits(
          bits,
          ALNUM.indexOf(text[i]) * 45 + ALNUM.indexOf(text[i + 1]),
          11,
        );
      } else appendBits(bits, ALNUM.indexOf(text[i]), 6);
    }
  }
  return bits;
}

// ---- error correction (Reed-Solomon over GF(256)) ----

function gfMultiply(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 2);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => {
      result[i] ^= gfMultiply(coef, factor);
    });
  }
  return result;
}

function addEccAndInterleave(data, version, level) {
  const blocks = BLOCKS[level][version];
  const eccLen = ECC_PER_BLOCK[level][version];
  const raw = Math.floor(rawDataModules(version) / 8);
  const shortBlocks = blocks - (raw % blocks);
  const shortLen = Math.floor(raw / blocks);
  const divisor = rsDivisor(eccLen);
  const list = [];
  for (let i = 0, k = 0; i < blocks; i++) {
    const dat = data.slice(
      k,
      k + shortLen - eccLen + (i < shortBlocks ? 0 : 1),
    );
    k += dat.length;
    const ecc = rsRemainder(dat, divisor);
    if (i < shortBlocks) dat.push(0);
    list.push(dat.concat(ecc));
  }
  const out = [];
  for (let i = 0; i < list[0].length; i++) {
    list.forEach((block, j) => {
      // The padding byte of the short blocks is not a codeword.
      if (i !== shortLen - eccLen || j >= shortBlocks) out.push(block[i]);
    });
  }
  return out;
}

// ---- the grid ----

const bit = (x, i) => ((x >>> i) & 1) !== 0;

function alignmentPositions(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const out = [6];
  for (let pos = sizeOf(version) - 7; out.length < count; pos -= step)
    out.splice(1, 0, pos);
  return out;
}

function buildGrid(codewords, version, level, forcedMask) {
  const size = sizeOf(version);
  const modules = Array.from({ length: size }, () =>
    new Array(size).fill(false),
  );
  const isFunction = Array.from({ length: size }, () =>
    new Array(size).fill(false),
  );
  const setFunction = (x, y, dark) => {
    modules[y][x] = dark;
    isFunction[y][x] = true;
  };

  // timing
  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0);
    setFunction(i, 6, i % 2 === 0);
  }
  // finders, with their separators
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size)
          setFunction(x, y, dist !== 2 && dist !== 4);
      }
    }
  };
  finder(3, 3);
  finder(size - 4, 3);
  finder(3, size - 4);
  // alignment
  const pos = alignmentPositions(version);
  pos.forEach((cy, i) => {
    pos.forEach((cx, j) => {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === pos.length - 1) ||
        (i === pos.length - 1 && j === 0)
      )
        return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunction(
            cx + dx,
            cy + dy,
            Math.max(Math.abs(dx), Math.abs(dy)) !== 1,
          );
        }
      }
    });
  });

  const drawFormat = (mask) => {
    const data = (FORMAT_BITS[level] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++) setFunction(8, i, bit(bits, i));
    setFunction(8, 7, bit(bits, 6));
    setFunction(8, 8, bit(bits, 7));
    setFunction(7, 8, bit(bits, 8));
    for (let i = 9; i < 15; i++) setFunction(14 - i, 8, bit(bits, i));
    for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, bit(bits, i));
    for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, bit(bits, i));
    setFunction(8, size - 8, true);
  };
  drawFormat(0);
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunction(a, b, bit(bits, i));
      setFunction(b, a, bit(bits, i));
    }
  }

  // the data, in the zigzag of two columns
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x] && i < codewords.length * 8) {
          modules[y][x] = bit(codewords[i >>> 3], 7 - (i & 7));
          i++;
        }
      }
    }
  }

  const applyMask = (mask) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const invert = [
          (x + y) % 2 === 0,
          y % 2 === 0,
          x % 3 === 0,
          (x + y) % 3 === 0,
          (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
          ((x * y) % 2) + ((x * y) % 3) === 0,
          (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
          (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
        ][mask];
        if (!isFunction[y][x] && invert) modules[y][x] = !modules[y][x];
      }
    }
  };

  let mask = forcedMask;
  if (mask === undefined) {
    let best = Infinity;
    for (let m = 0; m < 8; m++) {
      applyMask(m);
      drawFormat(m);
      const p = penalty(modules);
      if (p < best) {
        best = p;
        mask = m;
      }
      applyMask(m);
    }
  }
  applyMask(mask);
  drawFormat(mask);
  return { modules, mask, isFunction };
}

/** The penalty of a grid: what makes a mask bad (long runs, blocks, finder-like parts, imbalance). */
export function penalty(modules) {
  const size = modules.length;
  let score = 0;
  const line = (get) => {
    for (let a = 0; a < size; a++) {
      let run = 1;
      let bits = 0;
      for (let b = 0; b < size; b++) {
        const v = get(a, b);
        if (b > 0 && v === get(a, b - 1)) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score++;
        } else run = 1;
        // 10111010000 and its mirror (a finder-like part with a quiet zone)
        bits = ((bits << 1) | (v ? 1 : 0)) & 0x7ff;
        if (b >= 10 && (bits === 0x5d0 || bits === 0x05d)) score += 40;
      }
    }
  };
  line((y, x) => modules[y][x]);
  line((x, y) => modules[y][x]);
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (
        c === modules[y][x + 1] &&
        c === modules[y + 1][x] &&
        c === modules[y + 1][x + 1]
      )
        score += 3;
    }
  }
  let dark = 0;
  for (const row of modules) for (const m of row) if (m) dark++;
  const total = size * size;
  score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return score;
}

/**
 * The QR code of `text`: `{ modules, size, version, level, mode, mask }`, where
 * `modules[y][x]` is true for a dark module, and `codewords` are the bytes (data
 * and error correction, interleaved) the grid carries. Returns null for an empty text, or
 * one that does not fit in version 40 at that level. `level` is "L", "M", "Q"
 * or "H" (an unknown one is "M"); `minVersion` makes the code bigger than it
 * has to be. `mask` (0 to 7) is for tests; it is chosen for you.
 */
export function encodeQR(text, level = "M", { minVersion = 1, mask } = {}) {
  const value = String(text ?? "");
  if (value === "") return null;
  const lvl = LEVELS.includes(level) ? level : "M";
  const mode = modeOf(value);
  const first = Math.min(Math.max(Math.trunc(minVersion) || 1, 1), 40);
  let version = first;
  let bits;
  for (; ; version++) {
    if (version > 40) return null;
    bits = segmentBits(value, mode, version);
    if (bits.length <= dataCodewords(version, lvl) * 8) break;
  }
  const capacity = dataCodewords(version, lvl) * 8;
  appendBits(bits, 0, Math.min(4, capacity - bits.length));
  appendBits(bits, 0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11)
    appendBits(bits, pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let k = 0; k < 8; k++) byte = (byte << 1) | bits[i + k];
    data.push(byte);
  }
  const codewords = addEccAndInterleave(data, version, lvl);
  const grid = buildGrid(codewords, version, lvl, mask);
  return {
    modules: grid.modules,
    size: sizeOf(version),
    version,
    level: lvl,
    mode,
    mask: grid.mask,
    codewords,
  };
}

/** One SVG path for the dark modules, in module units (a run of modules is one rectangle). */
export function toPath(modules, quiet = 4) {
  let d = "";
  modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end]) end++;
      d += `M${x + quiet} ${y + quiet}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  });
  return d;
}
