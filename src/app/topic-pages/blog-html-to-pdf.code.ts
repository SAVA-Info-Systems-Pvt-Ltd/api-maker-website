// The invoice API of the post /blog/html-to-pdf-nodejs-without-puppeteer, as it ran in the test (API Maker 4.8.2, bloodpdf 1.8.2).
// Change it only together with a new run : the page shows it, and its numbers are of this code.

export const INVOICE_API_SETTINGS = `import * as T from 'types';

const text = { __type: T.EType.string, validations: { required: true } };
const party = { name: text, email: T.EType.string, address: [T.EType.string] };

let customApi: T.ICustomApiSettingsTypes = {
    name: 'Invoice PDF',
    path: '/invoice-pdf',
    requestMethod: T.ERequestMethod.POST,
    apiAccessType: T.EAPIAccessType.IS_PUBLIC,   // for the test : TOKEN_ACCESS before you go online
    runOnNativeProcess: true,                    // uses the packages in the folder of API Maker
    reqBodySchema: {
        number: text,
        issued: text,
        due: text,
        currency: { __type: T.EType.string, validations: { required: true, minLength: 3, maxLength: 3 } },
        from: party,
        to: party,
        taxRate: { __type: T.EType.number, validations: { required: true, min: 0 } },
        items: [{
            text,
            qty: { __type: T.EType.number, validations: { required: true, min: 1 } },
            price: { __type: T.EType.number, validations: { required: true, min: 0 } },
        }],
        note: T.EType.string,
    },
    errorList: [],
};
module.exports = customApi;`;

export const INVOICE_API = `import * as T from 'types';
import { readFileSync } from 'node:fs';
import { createEngine } from 'bloodpdf';

let engine: any;   // made once, then kept for the next requests

async function getEngine() {
    if (engine) return engine;
    const made = await createEngine();
    made.registerFont({ family: 'IBM Plex Sans', weight: 400, data: readFileSync('fonts/IBMPlexSans-Regular.ttf') });
    made.registerFont({ family: 'IBM Plex Sans', weight: 700, data: readFileSync('fonts/IBMPlexSans-Bold.ttf') });
    return engine = made;
}

// Text of a customer never becomes HTML
const safe = (text: any) => String(text ?? '').replace(/[&<>"']/g, c => \`&#\${c.charCodeAt(0)};\`);

const CSS = \`
  * { box-sizing: border-box; }
  body { font-family: 'IBM Plex Sans'; font-size: 11px; color: #1f2937; margin: 0; }
  h1 { font-size: 26px; margin: 0; color: #0c53a4; }
  table { width: 100%; border-collapse: collapse; }
  .top td { vertical-align: top; padding: 0; }
  .right { text-align: right; }
  .muted { color: #6b7280; }
  .name { font-size: 15px; font-weight: 700; }
  .box { margin: 22px 0; }
  .box td { width: 50%; vertical-align: top; padding: 12px; background: #f3f6fa; }
  .items th { text-align: left; background: #0c53a4; color: #ffffff; padding: 8px 10px; }
  .items th.right { text-align: right; }
  .items td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
  .sum { width: 46%; margin: 16px 0 0 54%; }
  .sum td { padding: 5px 10px; }
  .sum .total td { font-size: 15px; font-weight: 700; border-top: 2px solid #0c53a4; }
  .note { margin-top: 30px; }\`;

function invoiceHtml(inv: any) {
    const format = new Intl.NumberFormat('en-US', { style: 'currency', currency: inv.currency });
    const money = (value: number) => format.format(value);
    const net = inv.items.reduce((sum: number, i: any) => sum + i.qty * i.price, 0);
    const tax = net * inv.taxRate / 100;
    const party = (title: string, p: any) => \`<td><div class="muted">\${title}</div><div class="name">\${safe(p?.name)}</div>
        \${(p?.address || []).map((line: string) => \`<div>\${safe(line)}</div>\`).join('')}<div>\${safe(p?.email)}</div></td>\`;
    const rows = inv.items.map((i: any) => \`<tr><td>\${safe(i.text)}</td><td class="right">\${i.qty}</td>
        <td class="right">\${money(i.price)}</td><td class="right">\${money(i.qty * i.price)}</td></tr>\`).join('');

    return \`<!DOCTYPE html><html lang="en"><head><title>Invoice \${safe(inv.number)}</title><style>\${CSS}</style></head><body>
      <table class="top"><tr><td><h1>Invoice</h1><div class="muted">\${safe(inv.number)}</div></td>
        <td class="right"><div>Issued: \${safe(inv.issued)}</div><div>Due: \${safe(inv.due)}</div></td></tr></table>
      <table class="box"><tr>\${party('From', inv.from)}\${party('To', inv.to)}</tr></table>
      <table class="items"><thead><tr><th>Item</th><th class="right">Qty</th><th class="right">Price</th>
        <th class="right">Amount</th></tr></thead><tbody>\${rows}</tbody></table>
      <table class="sum"><tr><td>Subtotal</td><td class="right">\${money(net)}</td></tr>
        <tr><td>Tax (\${inv.taxRate} %)</td><td class="right">\${money(tax)}</td></tr>
        <tr class="total"><td>Total</td><td class="right">\${money(net + tax)}</td></tr></table>
      <p class="note muted">\${safe(inv.note)}</p></body></html>\`;
}

async function main(g: T.IAMGlobal) {
    const pdf = (await getEngine()).render(invoiceHtml(g.req.body), { pageSize: 'A4', margin: '14mm' });
    g.res.contentType = 'application/pdf' as T.EContentType;
    return Buffer.from(pdf);   // bytes go out as they are
}
module.exports = main;`;
