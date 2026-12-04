function escapeFilenameAscii(name: string): string {
  return name
    .replace(/["\\]/g, "_")
    .replace(/[^\x20-\x7E]/g, "_");
}

/** RFC 6266 filename + RFC 5987 filename* (encode ' ( ) * و غیر ASCII) */
export function attachmentContentDisposition(fileName: string): string {
  const ascii = escapeFilenameAscii(fileName);
  const encoded = encodeURIComponent(fileName)
    .replace(/['()]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/\*/g, "%2A");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}