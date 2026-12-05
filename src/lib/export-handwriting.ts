import { PAGE_SIZES, type HandwritingSettings } from '../core/handwriting';
import { downloadBlob } from './download';
import {
  buildHandwritingPages,
  drawHandwritingPage,
  ensureHandwritingFont,
  renderAllPages,
  toPngBlob,
  type ExportProgress,
} from './handwriting-render';

function stamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function downloadHandwritingPng(
  settings: HandwritingSettings,
  text: string,
  pageIndex: number,
): Promise<void> {
  await ensureHandwritingFont(settings);
  const pages = buildHandwritingPages(settings, text);
  const canvas = document.createElement('canvas');
  drawHandwritingPage(canvas, pages[pageIndex] ?? [], settings, pageIndex, pages.length);
  const blob = await toPngBlob(canvas);
  downloadBlob(`neurofont-homework-${stamp()}-p${pageIndex + 1}.png`, blob);
}

export async function downloadHandwritingPdf(
  settings: HandwritingSettings,
  text: string,
  onProgress?: (progress: ExportProgress) => void,
): Promise<number> {
  const canvases = await renderAllPages(settings, text, onProgress);
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: settings.pageSize === 'a4' ? 'a4' : 'letter',
    compress: true,
  });
  const [pageWidth, pageHeight] = PAGE_SIZES[settings.pageSize].pdf;
  canvases.forEach((canvas, index) => {
    if (index > 0) pdf.addPage();
    const image = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(image, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
  });
  pdf.save(`neurofont-homework-${stamp()}.pdf`);
  return canvases.length;
}
