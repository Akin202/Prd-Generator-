"use strict";
// ============================================================
// chunkPRD — Split a PRD into sections for embedding
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.chunkPRD = chunkPRD;
/**
 * Split a PRD into chunks by ## headers.
 * Each chunk includes the header + body text.
 * Sections longer than 2000 chars are further split by ### headers.
 *
 * @param prdContent - Raw markdown content of the PRD
 * @returns Array of PRD chunks with section metadata
 */
function chunkPRD(prdContent) {
    const chunks = [];
    const sections = prdContent.split(/(?=^## )/m);
    for (const section of sections) {
        const trimmed = section.trim();
        if (!trimmed)
            continue;
        // Extract section name from first line
        const firstLine = trimmed.split('\n')[0];
        const sectionName = firstLine.replace(/^#+\s*/, '').trim() || 'Introduction';
        // If section is too long (> 2000 chars), split further by ### headers
        if (trimmed.length > 2000) {
            const subsections = trimmed.split(/(?=^### )/m);
            for (const sub of subsections) {
                const subTrimmed = sub.trim();
                if (subTrimmed) {
                    chunks.push({
                        text: subTrimmed.slice(0, 2000),
                        section: sectionName,
                    });
                }
            }
        }
        else {
            chunks.push({
                text: trimmed,
                section: sectionName,
            });
        }
    }
    return chunks;
}
//# sourceMappingURL=chunkPRD.js.map