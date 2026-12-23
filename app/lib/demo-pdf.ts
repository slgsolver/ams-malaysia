import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { DemoReceipt } from "./demo-data";

export async function buildDemoReceiptPdf(receipt: DemoReceipt) {
  const doc = await PDFDocument.create();
  doc.setTitle(`AMS DEMO - ${receipt.id}`);
  doc.setAuthor("AMS Malaysia Demo");
  const page = doc.addPage([350, 380]);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.09, 0.24, 0.37);
  const blue = rgb(0.14, 0.43, 0.66);
  page.drawRectangle({ x: 0, y: 311, width: 350, height: 69, color: rgb(0.89, 0.95, 0.99) });
  const draw = (text: string, y: number, size = 11, strong = false) =>
    page.drawText(text, { x: 25, y, size, font: strong ? bold : normal, color: strong ? blue : navy });
  draw("AMS MALAYSIA  /  SAMPLE ONLY", 351, 14, true);
  draw("Fictitious receipt - not valid for tax claims", 327);
  draw(receipt.merchant, 279, 17, true);
  draw(`Receipt: ${receipt.id.toUpperCase()}`, 247);
  draw(`Date: ${receipt.date}`, 227);
  draw(`Category: ${receipt.category}`, 207);
  page.drawLine({ start: { x: 25, y: 184 }, end: { x: 325, y: 184 }, thickness: 1, color: blue });
  draw("TOTAL", 156, 12, true);
  draw(`RM ${receipt.amount.toFixed(2)}`, 122, 27, true);
  draw("Created for demonstration only.", 57, 10, true);
  draw("Not an invoice, e-Invoice, or proof of payment.", 38, 10);
  return doc.save({ useObjectStreams: false });
}
