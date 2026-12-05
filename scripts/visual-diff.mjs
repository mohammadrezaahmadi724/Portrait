import crypto from "crypto";
import fs from "fs";
import zlib from "zlib";

function readPngRgb(buf) {
  const sig = buf.subarray(0, 8);
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!sig.equals(pngSig)) throw new Error("not png");
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let compressed = null;
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      compressed = compressed ? Buffer.concat([compressed, data]) : Buffer.from(data);
    } else if (type === "IEND") break;
    offset += 12 + len;
  }
  if (!compressed || bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error("unsupported png format");
  }
  const raw = zlib.inflateSync(compressed);
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp + 1;
  const pixels = Buffer.alloc(width * height * 3);
  let prior = Buffer.alloc(width * bpp);
  let pOff = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pOff++];
    const row = raw.subarray(pOff, pOff + width * bpp);
    pOff += width * bpp;
    const recon = Buffer.alloc(row.length);
    for (let i = 0; i < row.length; i++) {
      const left = i >= bpp ? recon[i - bpp] : 0;
      const up = prior[i];
      let v = row[i];
      if (filter === 1) v = (v + left) & 0xff;
      else if (filter === 2) v = (v + up) & 0xff;
      else if (filter === 0) v = v & 0xff;
      recon[i] = v;
    }
    prior = recon;
    for (let x = 0; x < width; x++) {
      const di = (y * width + x) * 3;
      const si = x * bpp;
      pixels[di] = recon[si];
      pixels[di + 1] = recon[si + 1];
      pixels[di + 2] = recon[si + 2];
    }
  }
  return { width, height, pixels };
}

export function diffPercent(aBuf, bBuf, roi) {
  const a = readPngRgb(aBuf);
  const b = readPngRgb(bBuf);
  if (a.width !== b.width || a.height !== b.height) {
    return { percent: 100, width: a.width, height: a.height };
  }
  const { x0, y0, x1, y1 } = roi ?? {
    x0: 0,
    y0: 0,
    x1: a.width,
    y1: a.height,
  };
  let diff = 0;
  let total = 0;
  for (let y = y0; y < y1 && y < a.height; y++) {
    for (let x = x0; x < x1 && x < a.width; x++) {
      const i = (y * a.width + x) * 3;
      total++;
      if (
        a.pixels[i] !== b.pixels[i] ||
        a.pixels[i + 1] !== b.pixels[i + 1] ||
        a.pixels[i + 2] !== b.pixels[i + 2]
      ) {
        diff++;
      }
    }
  }
  return { percent: total ? (diff / total) * 100 : 0, width: a.width, height: a.height };
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  const aPath = process.argv[2];
  const bPath = process.argv[3];
  if (!aPath || !bPath) {
    console.error("usage: node scripts/visual-diff.mjs a.png b.png");
    process.exit(1);
  }
  const aBuf = fs.readFileSync(aPath);
  const bBuf = fs.readFileSync(bPath);
  const full = diffPercent(aBuf, bBuf);
  console.log(JSON.stringify({ full }, null, 2));
}