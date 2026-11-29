'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, sku, hsn, price, qty) {
  return { name, sku, hsn, price, qty, gstRate: undefined };
}

const cases = [
  {
    name: 'invoice uses HSN GST slabs for #1001',
    coupon: '',
    items: [
      item('Assam CTC Masala Chai 250g', 'BEV-001', '0902', 140, 2),
      item('Unpolished Toor Dal 1kg', 'GRN-002', '0713', 165, 2)
    ],
    invoiceExpected: {
      subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
        { name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 }
      ]
    },
    pricingExpected: { subtotal: 610, discount: 0, taxable: 610, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    name: 'invoice applies SAVE10 before tax for #1002',
    coupon: 'SAVE10',
    items: [
      item('Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 640, 1),
      item('Cold-Pressed Sunflower Oil 1L', 'OIL-001', '1512', 190, 2)
    ],
    invoiceExpected: {
      subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [
        { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
        { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
      ]
    },
    pricingExpected: { subtotal: 1020, discount: 102, taxable: 918, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'invoice caps SAVE10 and taxes on discounted value for #1004',
    coupon: 'SAVE10',
    items: [
      item('Cold-Pressed Groundnut Oil 5L', 'OIL-002', '1508', 1120, 2)
    ],
    invoiceExpected: {
      subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [
        { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    pricingExpected: { subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 invoice and pricing agree for uncouponed 18% HSN items',
    coupon: '',
    items: [
      item('Assam CTC Masala Chai 250g', 'BEV-001', '0902', 140, 1),
      item('Kokum Sherbet Concentrate 750ml', 'BEV-003', '2106', 180, 2)
    ],
    invoiceExpected: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
        { name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
      ]
    },
    pricingExpected: { subtotal: 500, discount: 0, taxable: 500, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const pricingFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual(invoiceFigures, scenario.invoiceExpected);
    assert.deepEqual({
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      taxable: pricingFigures.taxable,
      tax: pricingFigures.tax,
      cgst: pricingFigures.cgst,
      sgst: pricingFigures.sgst,
      total: pricingFigures.total
    }, scenario.pricingExpected);
  });
}

test('invoice matches checkout HSN GST and pre-tax SAVE10 figures for #1002', () => {
  const items = [
    item('Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 640, 1),
    item('Cold-Pressed Sunflower Oil 1L', 'OIL-001', '1512', 190, 2)
  ];
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });
  const pricingFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(invoiceFigures, {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.equal(invoiceFigures.subtotal, pricingFigures.subtotal);
  assert.equal(invoiceFigures.discount, pricingFigures.discount);
  assert.equal(invoiceFigures.tax, pricingFigures.tax);
  assert.equal(invoiceFigures.total, pricingFigures.total);
});
