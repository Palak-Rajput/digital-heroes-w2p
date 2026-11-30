import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import { DesignerCanvas, DesignerElement, CsvVariableDataRow, ProductDivisionId } from '@/types';
import { PRODUCT_DIVISIONS } from './products';

// 1 mm = 2.83465 PostScript points
const MM_TO_PT = 2.83465;

export interface GeneratePdfOptions {
  orderNumber: string;
  divisionId: ProductDivisionId;
  canvas: DesignerCanvas;
  csvRows?: CsvVariableDataRow[];
  includeBleed?: boolean;
  includeCropMarks?: boolean;
  version?: number;
}

/**
 * Server-side high-resolution print PDF generation
 * Meets PRD § 07 requirements: bleed, trim marks, shrink-to-fit, CSV merge, predictable naming.
 */
export async function generatePrintReadyPdf(options: GeneratePdfOptions): Promise<{ pdfBytes: Uint8Array; fileName: string; directoryName: string }> {
  const { orderNumber, divisionId, canvas, csvRows, includeBleed = true, includeCropMarks = true, version = 1 } = options;
  const division = PRODUCT_DIVISIONS[divisionId];
  const dateStr = new Date().toISOString().split('T')[0];
  const safeDivName = division.name.replace(/[^a-zA-Z0-9]/g, '');
  const directoryName = `${orderNumber}_${safeDivName}_${dateStr}_Output`;
  const fileName = `${orderNumber}_${safeDivName}_${dateStr}_v${version}_print.pdf`;

  const pdfDoc = await PDFDocument.create();
  const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontHelveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontCourier = await pdfDoc.embedFont(StandardFonts.Courier);
  const fontCourierBold = await pdfDoc.embedFont(StandardFonts.CourierBold);
  const fontTimes = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontTimesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const getFont = (fontFamily?: string, bold?: boolean) => {
    const f = (fontFamily || '').toLowerCase();
    if (f.includes('courier') || f.includes('mono')) return bold ? fontCourierBold : fontCourier;
    if (f.includes('serif') || f.includes('times')) return bold ? fontTimesBold : fontTimes;
    return bold ? fontHelveticaBold : fontHelvetica;
  };

  const bleedMm = includeBleed ? canvas.bleedMm : 0;
  // Slug margin around the page for crop marks and job info (10mm slug)
  const slugMm = includeCropMarks ? 10 : 0;

  const trimWidthPt = canvas.widthMm * MM_TO_PT;
  const trimHeightPt = canvas.heightMm * MM_TO_PT;
  const bleedPt = bleedMm * MM_TO_PT;
  const slugPt = slugMm * MM_TO_PT;

  const totalPageWidthPt = trimWidthPt + (2 * bleedPt) + (2 * slugPt);
  const totalPageHeightPt = trimHeightPt + (2 * bleedPt) + (2 * slugPt);

  // Origin (0,0) of the Trim Box on the page
  const trimOriginX = slugPt + bleedPt;
  const trimOriginY = slugPt + bleedPt;

  // Determine rows to render: if CSV is attached, render one page per row; otherwise 1 page
  const rowsToProcess = (csvRows && csvRows.length > 0) ? csvRows : [{ rowId: 0, data: {} }];

  for (let rowIndex = 0; rowIndex < rowsToProcess.length; rowIndex++) {
    const currentRow = rowsToProcess[rowIndex];
    const page = pdfDoc.addPage([totalPageWidthPt, totalPageHeightPt]);

    // 1. Draw Bleed Canvas Background
    if (canvas.backgroundColor && canvas.backgroundColor !== 'transparent') {
      const bgRgb = hexToRgb(canvas.backgroundColor);
      page.drawRectangle({
        x: trimOriginX - bleedPt,
        y: trimOriginY - bleedPt,
        width: trimWidthPt + 2 * bleedPt,
        height: trimHeightPt + 2 * bleedPt,
        color: bgRgb,
      });
    }

    // 2. Draw Elements
    for (const el of canvas.elements) {
      // In PDF coordinate system: (0,0) is bottom-left
      // In canvas/SVG coordinate system: (0,0) is top-left
      const elWidthPt = el.widthMm * MM_TO_PT;
      const elHeightPt = el.heightMm * MM_TO_PT;
      const elXPt = trimOriginX + (el.xMm * MM_TO_PT);
      const elYPt = trimOriginY + trimHeightPt - ((el.yMm + el.heightMm) * MM_TO_PT);

      if (el.type === 'shape') {
        const fillColor = el.fillColor && el.fillColor !== 'transparent' ? hexToRgb(el.fillColor) : undefined;
        const strokeColor = el.strokeColor ? hexToRgb(el.strokeColor) : undefined;
        const borderWidth = (el.strokeWidthMm || 0.5) * MM_TO_PT;

        if (el.shapeType === 'circle') {
          page.drawEllipse({
            x: elXPt + elWidthPt / 2,
            y: elYPt + elHeightPt / 2,
            xScale: elWidthPt / 2,
            yScale: elHeightPt / 2,
            color: fillColor,
            borderColor: strokeColor,
            borderWidth: strokeColor ? borderWidth : 0,
          });
        } else {
          page.drawRectangle({
            x: elXPt,
            y: elYPt,
            width: elWidthPt,
            height: elHeightPt,
            color: fillColor,
            borderColor: strokeColor,
            borderWidth: strokeColor ? borderWidth : 0,
          });
        }
      } else if (el.type === 'text' || el.type === 'placeholder') {
        // Resolve variable text if placeholder
        let renderedText = el.text || '';
        if (el.csvColumnKey && currentRow.data[el.csvColumnKey]) {
          renderedText = currentRow.data[el.csvColumnKey];
        } else {
          // Replace placeholders like {{bib_number}} with row data or clean placeholder
          renderedText = renderedText.replace(/\{\{(\w+)\}\}/g, (_, key) => {
            return currentRow.data[key] || `[${key}]`;
          });
        }

        const isBold = el.fontWeight === 'bold' || el.fontWeight === '600';
        const font = getFont(el.fontFamily, isBold);
        let fontSize = el.fontSizePt || 14;
        const textColor = hexToRgb(el.textColor || '#000000');

        // PRD Requirement: Per-placeholder shrink-to-fit typography rules
        if (el.shrinkToFit) {
          const minFontSize = el.minFontSizePt || 8;
          let measuredWidth = font.widthOfTextAtSize(renderedText, fontSize);
          
          while (measuredWidth > elWidthPt && fontSize > minFontSize) {
            fontSize -= 0.5;
            measuredWidth = font.widthOfTextAtSize(renderedText, fontSize);
          }
        }

        const textWidth = font.widthOfTextAtSize(renderedText, fontSize);
        let textX = elXPt;
        if (el.textAlign === 'center') {
          textX = elXPt + (elWidthPt - textWidth) / 2;
        } else if (el.textAlign === 'right') {
          textX = elXPt + (elWidthPt - textWidth);
        }

        // Center vertically inside element bounding box
        const textY = elYPt + (elHeightPt - fontSize) / 2 + (fontSize * 0.2);

        page.drawText(renderedText, {
          x: textX,
          y: textY,
          size: fontSize,
          font,
          color: textColor,
        });
      }
    }

    // 3. Draw Professional Crop Marks & Bleed Marks
    if (includeCropMarks) {
      const markLen = 6 * MM_TO_PT; // 6mm crop mark lines
      const markColor = rgb(0.2, 0.2, 0.2);
      const markThickness = 0.5;

      // Top-Left crop marks
      page.drawLine({ start: { x: trimOriginX, y: trimOriginY + trimHeightPt + bleedPt }, end: { x: trimOriginX, y: trimOriginY + trimHeightPt + bleedPt + markLen }, thickness: markThickness, color: markColor });
      page.drawLine({ start: { x: trimOriginX - bleedPt, y: trimOriginY + trimHeightPt }, end: { x: trimOriginX - bleedPt - markLen, y: trimOriginY + trimHeightPt }, thickness: markThickness, color: markColor });

      // Top-Right crop marks
      page.drawLine({ start: { x: trimOriginX + trimWidthPt, y: trimOriginY + trimHeightPt + bleedPt }, end: { x: trimOriginX + trimWidthPt, y: trimOriginY + trimHeightPt + bleedPt + markLen }, thickness: markThickness, color: markColor });
      page.drawLine({ start: { x: trimOriginX + trimWidthPt + bleedPt, y: trimOriginY + trimHeightPt }, end: { x: trimOriginX + trimWidthPt + bleedPt + markLen, y: trimOriginY + trimHeightPt }, thickness: markThickness, color: markColor });

      // Bottom-Left crop marks
      page.drawLine({ start: { x: trimOriginX, y: trimOriginY - bleedPt }, end: { x: trimOriginX, y: trimOriginY - bleedPt - markLen }, thickness: markThickness, color: markColor });
      page.drawLine({ start: { x: trimOriginX - bleedPt, y: trimOriginY }, end: { x: trimOriginX - bleedPt - markLen, y: trimOriginY }, thickness: markThickness, color: markColor });

      // Bottom-Right crop marks
      page.drawLine({ start: { x: trimOriginX + trimWidthPt, y: trimOriginY - bleedPt }, end: { x: trimOriginX + trimWidthPt, y: trimOriginY - bleedPt - markLen }, thickness: markThickness, color: markColor });
      page.drawLine({ start: { x: trimOriginX + trimWidthPt + bleedPt, y: trimOriginY }, end: { x: trimOriginX + trimWidthPt + bleedPt + markLen, y: trimOriginY }, thickness: markThickness, color: markColor });

      // Technical Job Header Information Slug
      const slugText = `DIGITAL HEROES PRINT ENGINE | ${orderNumber} | ${division.name} | Size: ${canvas.widthMm}x${canvas.heightMm}mm (+${bleedMm}mm bleed) | Page ${rowIndex + 1}/${rowsToProcess.length}`;
      page.drawText(slugText, {
        x: trimOriginX,
        y: totalPageHeightPt - (5 * MM_TO_PT),
        size: 7,
        font: fontCourier,
        color: rgb(0.3, 0.3, 0.3),
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  return { pdfBytes, fileName, directoryName };
}

/**
 * Creates a ZIP archive containing individual PDFs for every row in a variable-data batch
 */
export async function generateVariableDataZip(options: GeneratePdfOptions): Promise<{ zipBytes: Uint8Array; zipFileName: string }> {
  const { orderNumber, divisionId, canvas, csvRows, version = 1 } = options;
  const division = PRODUCT_DIVISIONS[divisionId];
  const dateStr = new Date().toISOString().split('T')[0];
  const safeDivName = division.name.replace(/[^a-zA-Z0-9]/g, '');
  const zipFileName = `${orderNumber}_${safeDivName}_${dateStr}_VariableData_Batch.zip`;

  const zip = new JSZip();
  const folder = zip.folder(`${orderNumber}_${safeDivName}_Batch`);

  const rows = csvRows && csvRows.length > 0 ? csvRows : [{ rowId: 1, data: { bib_number: 'SAMPLE-01' } }];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowIdentifier = row.data.bib_number || row.data.athlete_name || `row_${i + 1}`;
    const safeId = String(rowIdentifier).replace(/[^a-zA-Z0-9_-]/g, '_');

    const singlePdfResult = await generatePrintReadyPdf({
      ...options,
      csvRows: [row],
    });

    const itemFileName = `${orderNumber}_${safeDivName}_${safeId}.pdf`;
    folder?.file(itemFileName, singlePdfResult.pdfBytes);
  }

  const zipBytes = await zip.generateAsync({ type: 'uint8array' });
  return { zipBytes, zipFileName };
}

function hexToRgb(hex: string) {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return rgb(0, 0, 0);

  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return rgb(r, g, b);
}
