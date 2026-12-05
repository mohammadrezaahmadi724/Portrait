import assert from "node:assert/strict";
import { describe, it } from "node:test";
import zlib from "node:zlib";

function png(w, h, fillRgb) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++) {
    const i = 1 + x * 3;
    row[i] = fillRgb[0];
    row[i + 1] = fillRgb[1];
    row[i + 2] = fillRgb[2];
  }
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  const idat = zlib.deflateSync(raw);
  const len = (n) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n, 0);
    return b;
  };
  const chunk = (type, data) => Buffer.concat([len(data.length), Buffer.from(type), data, len(0)]);
  const crc = Buffer.alloc(4);
  return Buffer.concat([signature, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", crc)]);
}

describe("visual-diff", () => {
  it("reports zero percent for identical png", async () => {
    const { diffPercent } = await import("../scripts/visual-diff.mjs");
    const a = png(4, 4, [10, 20, 30]);
    const r = diffPercent(a, Buffer.from(a));
    assert.equal(r.percent, 0);
  });
});