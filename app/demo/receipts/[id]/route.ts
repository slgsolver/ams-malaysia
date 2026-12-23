import { demoAccountIds, demoReceipts, findDemoReceipt } from "../../../lib/demo-data";
import { buildDemoReceiptPdf } from "../../../lib/demo-pdf";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return demoAccountIds.flatMap((account) => demoReceipts[account].map(({ id }) => ({ id })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const receipt = findDemoReceipt((await params).id);
  if (!receipt) return new Response("Demo receipt not found.", { status: 404 });
  const pdf = await buildDemoReceiptPdf(receipt);
  return new Response(Uint8Array.from(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${receipt.id}.pdf"`, "X-Robots-Tag": "noindex" },
  });
}
