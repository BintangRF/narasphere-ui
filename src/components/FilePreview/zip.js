// Reads the files of a ZIP (a .docx and an .xlsx are ZIPs). It reads the list
// at the end of the file, then inflates each entry with the browser's own
// DecompressionStream, so there is no library. Nothing is run or kept.

const decoder = /* @__PURE__ */ new TextDecoder();

async function inflate(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * The entries of a ZIP: `{ names, read(name) }`. `read` gives the bytes of an
 * entry (or null), `readText` the text. Entries stored or deflated are read;
 * an encrypted file, or another way of packing, throws.
 */
export function unzip(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("This is not a ZIP file");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const entries = new Map();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(at, true) !== 0x02014b50)
      throw new Error("The ZIP is damaged");
    const flags = view.getUint16(at + 8, true);
    const method = view.getUint16(at + 10, true);
    const size = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const extra = view.getUint16(at + 30, true);
    const comment = view.getUint16(at + 32, true);
    const local = view.getUint32(at + 42, true);
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    entries.set(name, { flags, method, size, local });
    at += 46 + nameLength + extra + comment;
  }
  const cache = new Map();
  const read = (name) => {
    const entry = entries.get(name);
    if (!entry) return Promise.resolve(null);
    if (!cache.has(name)) {
      cache.set(
        name,
        (async () => {
          if (entry.flags & 1) throw new Error("The file is encrypted");
          const l = entry.local;
          if (view.getUint32(l, true) !== 0x04034b50)
            throw new Error("The ZIP is damaged");
          const from =
            l +
            30 +
            view.getUint16(l + 26, true) +
            view.getUint16(l + 28, true);
          const data = bytes.subarray(from, from + entry.size);
          if (entry.method === 0) return data;
          if (entry.method === 8) return inflate(data);
          throw new Error("This kind of ZIP is not supported");
        })(),
      );
    }
    return cache.get(name);
  };
  return {
    names: [...entries.keys()],
    read,
    readText: async (name) => {
      const data = await read(name);
      return data ? decoder.decode(data).replace(/^\uFEFF/, "") : null;
    },
  };
}
