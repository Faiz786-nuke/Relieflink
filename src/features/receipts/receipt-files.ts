import { cartTotal, type Donation } from '@/domain/donation';
import { downloadFile } from '@/shared/lib/download';
import { formatCurrency, formatDate } from '@/shared/lib/format';

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function page(title: string, donorName: string, donations: Donation[]): string {
  const rows = donations
    .map(
      (d) =>
        `<tr><td>${formatDate(d.createdAt)}</td><td>${escapeHtml(d.campaignTitle)}</td><td>${escapeHtml(d.receiptId)}</td><td>${escapeHtml(d.ledgerRef)}</td><td class="n">${formatCurrency(d.amount)}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#0f2133;max-width:46rem;margin:3rem auto;padding:0 1.5rem}h1{font-size:1.75rem;margin:0}
.demo{border:2px solid #b42318;color:#b42318;padding:.75rem 1rem;font-weight:600}table{width:100%;border-collapse:collapse;margin:1.5rem 0}
th,td{text-align:left;padding:.5rem;border-bottom:1px solid #d3dce5}.n{text-align:right}</style>
<h1>${escapeHtml(title)}</h1><p>Donor: ${escapeHtml(donorName)}</p>
<p class="demo">Sample document from a demo project. Not a tax receipt. No money was donated.</p>
<table><thead><tr><th>Date</th><th>Campaign</th><th>Receipt</th><th>Tracking ID</th><th class="n">Amount</th></tr></thead>
<tbody>${rows}</tbody><tfoot><tr><th colspan="4">Total</th><th class="n">${formatCurrency(cartTotal(donations))}</th></tr></tfoot></table></html>`;
}

/** Self-contained HTML opens anywhere and prints to PDF. */
export function downloadReceipt(donorName: string, donation: Donation): void {
  downloadFile(`receipt-${donation.receiptId}.html`, page(`Sample receipt ${donation.receiptId}`, donorName, [donation]), 'text/html');
}

export function downloadYearlyReport(donorName: string, year: number, donations: Donation[]): void {
  downloadFile(`donation-report-${year}.html`, page(`Sample donation report ${year}`, donorName, donations), 'text/html');
}
