import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
} from 'docx';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type DocxChild = Paragraph | Table;

// ---------------------------------------------------------------------------
// Inline markdown parser helpers
// ---------------------------------------------------------------------------

/**
 * Parse a line that may contain inline markdown tokens (`**bold**`, `` `code` ``)
 * and return an array of TextRun objects.
 */
function parseInlineMarkdown(text: string): TextRun[] {
  const runs: TextRun[] = [];

  // Regex matches **bold**, `code`, or plain text segments
  const inlineRegex = /(\*\*([^*]+)\*\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineRegex.exec(text)) !== null) {
    // Plain text before the match
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index);
      if (plain) {
        runs.push(new TextRun({ text: plain }));
      }
    }

    if (match[2] !== undefined) {
      // **bold**
      runs.push(new TextRun({ text: match[2], bold: true }));
    } else if (match[3] !== undefined) {
      // `code`
      runs.push(
        new TextRun({
          text: match[3],
          font: 'Consolas',
          shading: {
            type: 'clear',
            color: 'auto',
            fill: 'F3F4F6',
          },
        })
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    const remaining = text.slice(lastIndex);
    if (remaining) {
      runs.push(new TextRun({ text: remaining }));
    }
  }

  // Guard: always return at least one run to avoid empty paragraphs
  if (runs.length === 0) {
    runs.push(new TextRun({ text: '' }));
  }

  return runs;
}

// ---------------------------------------------------------------------------
// Table parser
// ---------------------------------------------------------------------------

/**
 * Parse a contiguous block of GFM table lines and return a docx Table.
 */
function parseTable(lines: string[]): Table {
  // Filter out the separator row (e.g. |---|---|)
  const dataRows = lines.filter(
    (l) => !/^\s*\|?\s*[-:]+[-| :]*\s*\|?\s*$/.test(l)
  );

  const rows = dataRows.map((line, rowIndex) => {
    // Split on | but ignore leading/trailing pipes
    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

    return new TableRow({
      children: cells.map(
        (cellText) =>
          new TableCell({
            children: [
              new Paragraph({
                children: parseInlineMarkdown(cellText),
                ...(rowIndex === 0 ? { style: 'TableHeader' } : {}),
              }),
            ],
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E0' },
              bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E0' },
              left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E0' },
              right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E0' },
            },
            shading:
              rowIndex === 0
                ? { type: 'clear', color: 'auto', fill: 'F7FAFC' }
                : undefined,
          })
      ),
    });
  });

  return new Table({
    rows,
    width: { size: 100, type: WidthType.PERCENTAGE },
  });
}

// ---------------------------------------------------------------------------
// Main markdown -> docx converter
// ---------------------------------------------------------------------------

/**
 * Convert a markdown string to an array of docx document children.
 */
function markdownToDocxChildren(markdown: string): DocxChild[] {
  const children: DocxChild[] = [];
  const lines = markdown.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // -----------------------------------------------------------------------
    // Fenced code block  (``` ... ```)
    // -----------------------------------------------------------------------
    if (/^```/.test(line)) {
      const lang = line.replace(/^```/, '').trim().toLowerCase();
      const codeLines: string[] = [];
      i++;

      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```

      if (lang === 'mermaid') {
        // Replace mermaid diagrams with a placeholder note
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: '[Diagram - view in app]',
                italics: true,
                color: '6366F1',
                font: 'Consolas',
              }),
            ],
          })
        );
      } else {
        // Monospace code block
        for (const codeLine of codeLines) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: codeLine || ' ',
                  font: 'Consolas',
                  size: 18, // 9pt
                }),
              ],
              shading: { type: 'clear', color: 'auto', fill: 'F7FAFC' },
              border: {
                left: { style: BorderStyle.SINGLE, size: 6, color: 'E2E8F0' },
              },
              indent: { left: 360 },
            })
          );
        }
      }
      continue;
    }

    // -----------------------------------------------------------------------
    // GFM Table block
    // -----------------------------------------------------------------------
    if (/^\|/.test(line)) {
      const tableLines: string[] = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length > 0) {
        children.push(parseTable(tableLines));
      }
      continue;
    }

    // -----------------------------------------------------------------------
    // Heading levels
    // -----------------------------------------------------------------------
    const h3Match = /^### (.+)/.exec(line);
    if (h3Match) {
      children.push(
        new Paragraph({
          text: h3Match[1].trim(),
          heading: HeadingLevel.HEADING_3,
        })
      );
      i++;
      continue;
    }

    const h2Match = /^## (.+)/.exec(line);
    if (h2Match) {
      children.push(
        new Paragraph({
          text: h2Match[1].trim(),
          heading: HeadingLevel.HEADING_2,
        })
      );
      i++;
      continue;
    }

    const h1Match = /^# (.+)/.exec(line);
    if (h1Match) {
      children.push(
        new Paragraph({
          text: h1Match[1].trim(),
          heading: HeadingLevel.HEADING_1,
        })
      );
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // Bullet list item
    // -----------------------------------------------------------------------
    const listMatch = /^[-*+] (.+)/.exec(line);
    if (listMatch) {
      children.push(
        new Paragraph({
          children: parseInlineMarkdown(listMatch[1].trim()),
          bullet: { level: 0 },
        })
      );
      i++;
      continue;
    }

    // Numbered list item
    const numberedMatch = /^\d+\. (.+)/.exec(line);
    if (numberedMatch) {
      children.push(
        new Paragraph({
          children: parseInlineMarkdown(numberedMatch[1].trim()),
          numbering: { reference: 'default-numbering', level: 0 },
        })
      );
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // Blockquote
    // -----------------------------------------------------------------------
    const blockquoteMatch = /^> (.+)/.exec(line);
    if (blockquoteMatch) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: blockquoteMatch[1].trim(),
              italics: true,
              color: '718096',
            }),
          ],
          indent: { left: 720 },
          border: {
            left: { style: BorderStyle.SINGLE, size: 8, color: '6366F1' },
          },
        })
      );
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // Horizontal rule
    // -----------------------------------------------------------------------
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '' })],
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 2, color: 'E2E8F0' },
          },
        })
      );
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // Empty line -> blank paragraph
    // -----------------------------------------------------------------------
    if (line.trim() === '') {
      children.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
      i++;
      continue;
    }

    // -----------------------------------------------------------------------
    // Regular paragraph with inline markdown
    // -----------------------------------------------------------------------
    children.push(
      new Paragraph({
        children: parseInlineMarkdown(line),
        alignment: AlignmentType.LEFT,
      })
    );
    i++;
  }

  return children;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a real .docx Blob from a markdown string using the `docx` library.
 */
export async function generateDocxBlob(markdownContent: string): Promise<Blob> {
  const docChildren = markdownToDocxChildren(markdownContent);

  const doc = new Document({
    title: 'Product Requirements Document',
    creator: 'Architect Pro',
    description: 'Generated by Architect Pro',
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 24, // 12pt
            color: '1A202C',
          },
          paragraph: {
            spacing: { after: 200 },
          },
        },
        heading1: {
          run: {
            font: 'Calibri',
            size: 44, // 22pt
            bold: true,
            color: '1A202C',
          },
          paragraph: {
            spacing: { before: 400, after: 200 },
          },
        },
        heading2: {
          run: {
            font: 'Calibri',
            size: 36, // 18pt
            bold: true,
            color: '2D3748',
          },
          paragraph: {
            spacing: { before: 360, after: 160 },
            border: {
              bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
            },
          },
        },
        heading3: {
          run: {
            font: 'Calibri',
            size: 28, // 14pt
            bold: true,
            color: '4A5568',
          },
          paragraph: {
            spacing: { before: 280, after: 120 },
          },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: 'default-numbering',
          levels: [
            {
              level: 0,
              format: 'decimal',
              text: '%1.',
              alignment: AlignmentType.LEFT,
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,    // 1 inch
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: docChildren,
      },
    ],
  });

  const buffer = await Packer.toBlob(doc);
  return buffer;
}

// ---------------------------------------------------------------------------
// PDF export via browser print
// ---------------------------------------------------------------------------

/**
 * Open the markdown content as a styled HTML page in a new window and
 * trigger the browser's print dialog (which can save as PDF).
 */
export function exportAsPdf(markdownContent: string): void {
  const html = markdownContent
    // Code blocks (must come before inline code)
    .replace(
      /```[\w]*\n([\s\S]*?)```/g,
      (_match: string, code: string) =>
        `<pre><code>${escapeHtml(code)}</code></pre>`
    )
    // Mermaid blocks already handled above, but strip any leftovers
    .replace(/```mermaid[\s\S]*?```/g, '<p><em>[Diagram - view in app]</em></p>')
    // Headings
    .replace(/^### (.+)/gm, '<h3>$1</h3>')
    .replace(/^## (.+)/gm, '<h2>$1</h2>')
    .replace(/^# (.+)/gm, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Blockquote
    .replace(/^> (.+)/gm, '<blockquote>$1</blockquote>')
    // Horizontal rule
    .replace(/^---+$/gm, '<hr>')
    // Unordered list items
    .replace(/^[-*+] (.+)/gm, '<li>$1</li>')
    // Ordered list items
    .replace(/^\d+\. (.+)/gm, '<li>$1</li>')
    // Wrap consecutive <li> items (simplified)
    .replace(/((<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>')
    // Paragraphs: double newline becomes <p>
    .replace(/\n\n/g, '</p><p>')
    // Single newlines to <br>
    .replace(/\n/g, '<br>');

  const styledHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Product Requirements Document</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; }

    body {
      font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
      font-size: 12pt;
      line-height: 1.7;
      color: #1a202c;
      margin: 0;
      padding: 0;
      background: #fff;
    }

    .page {
      max-width: 800px;
      margin: 0 auto;
      padding: 60px 80px;
    }

    h1 {
      font-size: 28pt;
      font-weight: 700;
      color: #1a202c;
      border-bottom: 2px solid #6366f1;
      padding-bottom: 12px;
      margin-top: 0;
      margin-bottom: 20px;
    }

    h2 {
      font-size: 18pt;
      font-weight: 600;
      color: #2d3748;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 8px;
      margin-top: 32px;
      margin-bottom: 16px;
    }

    h3 {
      font-size: 14pt;
      font-weight: 600;
      color: #4a5568;
      margin-top: 24px;
      margin-bottom: 12px;
    }

    p { margin: 12px 0; }

    ul, ol {
      margin: 12px 0;
      padding-left: 28px;
    }

    li { margin: 6px 0; }

    blockquote {
      border-left: 4px solid #6366f1;
      margin: 16px 0;
      padding: 8px 16px;
      color: #718096;
      font-style: italic;
      background: #f7f8ff;
    }

    code {
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 10pt;
      background: #f3f4f6;
      padding: 2px 5px;
      border-radius: 3px;
    }

    pre {
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      overflow-x: auto;
      margin: 16px 0;
    }

    pre code {
      background: none;
      padding: 0;
      font-size: 10pt;
    }

    table {
      border-collapse: collapse;
      width: 100%;
      margin: 20px 0;
      font-size: 11pt;
    }

    th, td {
      border: 1px solid #cbd5e0;
      padding: 10px 14px;
      text-align: left;
    }

    th {
      background: #f7fafc;
      font-weight: 600;
    }

    hr {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 24px 0;
    }

    strong { font-weight: 600; }

    @media print {
      body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
      .page { padding: 0; max-width: 100%; }
      h1 { page-break-after: avoid; }
      h2, h3 { page-break-after: avoid; }
      pre, table { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <p>${html}</p>
  </div>
  <script>
    window.onload = function() { window.print(); };
  </script>
</body>
</html>`;

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (printWindow) {
    printWindow.document.write(styledHtml);
    printWindow.document.close();
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
