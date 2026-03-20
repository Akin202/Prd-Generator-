import LZString from 'lz-string';

/** Compress PRD content for URL encoding */
export function encodePRD(content: string): string {
  return LZString.compressToEncodedURIComponent(content);
}

/** Decompress PRD content from URL parameter */
export function decodePRD(encoded: string): string {
  return LZString.decompressFromEncodedURIComponent(encoded) ?? '';
}

/** Generate a shareable URL for a PRD */
export function generateShareUrl(content: string): string {
  const encoded = encodePRD(content);
  return `${window.location.origin}/shared/${encoded}`;
}
