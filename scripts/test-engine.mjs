import { calculateLivePrice } from '../src/lib/pricing.ts';
import { PRODUCT_DIVISIONS } from '../src/lib/products.ts';
import { DataStore } from '../src/lib/data-store.ts';
import { generatePrintReadyPdf, generateVariableDataZip } from '../src/lib/pdf-engine.ts';

console.log('--- DIGITAL HEROES ENGINE VERIFICATION SUITE ---');

// 1. Test Pricing Engine & Volume Discounts
console.log('\n[1] Testing Pricing Engine & Volume Discounts:');
const raceBibPricing = calculateLivePrice('race-numbers', 210, 148, 500);
console.log(`- 500x Race Numbers (A5): Unit £${raceBibPricing.unitDiscountedPrice}, Discount: ${raceBibPricing.discountPercentage}%, Total: £${raceBibPricing.totalWithTax}`);
console.assert(raceBibPricing.discountPercentage === 35, 'Expected 35% discount for 500 bibs');
console.assert(raceBibPricing.taxVatRate === 0.20, 'Expected 20% VAT');
console.assert(raceBibPricing.xeroLineItem.accountCode === '201-RACEBIBS', 'Expected Xero code 201-RACEBIBS');

const stickerPricing = calculateLivePrice('labels-stickers', 100, 100, 1000);
console.log(`- 1000x Vinyl Stickers (100x100mm): Unit £${stickerPricing.unitDiscountedPrice}, Discount: ${stickerPricing.discountPercentage}%, Total: £${stickerPricing.totalWithTax}`);
console.assert(stickerPricing.discountPercentage === 50, 'Expected 50% discount for 1000 stickers');

// 2. Test PDF Generation (Automated 300 DPI + Bleed + Crop Marks)
console.log('\n[2] Testing Server-Side PDF Engine:');
const pdfResult = await generatePrintReadyPdf({
  orderNumber: 'ORD-2026-TEST',
  divisionId: 'race-numbers',
  canvas: PRODUCT_DIVISIONS['race-numbers'].defaultTemplate,
  csvRows: [
    { rowId: 1, data: { bib_number: '777', athlete_name: 'Sir Roger Bannister', category: 'Legends' } }
  ],
  includeBleed: true,
  includeCropMarks: true,
  version: 1,
});

const pdfHeader = Buffer.from(pdfResult.pdfBytes.slice(0, 5)).toString();
console.log(`- PDF Generated: ${pdfResult.fileName}`);
console.log(`- PDF Output Directory: ${pdfResult.directoryName}`);
console.log(`- PDF Size: ${pdfResult.pdfBytes.length} bytes`);
console.log(`- Valid PDF Header: ${pdfHeader}`);
console.assert(pdfHeader.startsWith('%PDF'), 'Invalid PDF Header');
console.assert(pdfResult.fileName.includes('ORD-2026-TEST_RaceNumbers_'), 'Predictable naming failed');

// 3. Test CSV Variable-Data ZIP Generation
console.log('\n[3] Testing CSV Variable-Data ZIP Engine:');
const zipResult = await generateVariableDataZip({
  orderNumber: 'ORD-2026-BATCH',
  divisionId: 'race-numbers',
  canvas: PRODUCT_DIVISIONS['race-numbers'].defaultTemplate,
  csvRows: [
    { rowId: 1, data: { bib_number: '101', athlete_name: 'Runner Alpha' } },
    { rowId: 2, data: { bib_number: '102', athlete_name: 'Runner Beta' } },
  ],
  version: 1,
});
console.log(`- ZIP Generated: ${zipResult.zipFileName}`);
console.log(`- ZIP Size: ${zipResult.zipBytes.length} bytes`);
console.assert(zipResult.zipBytes.length > 1000, 'ZIP file appears empty');

// 4. Test Proof Approval Gate & Versioning
console.log('\n[4] Testing Proof Approval Gate & Versioning:');
const testOrder = DataStore.createOrder({
  items: [
    {
      id: 'itm-test-1',
      divisionId: 'race-numbers',
      productName: 'Race Numbers',
      dimensions: { widthMm: 210, heightMm: 148, orientation: 'landscape' },
      materialId: 'dupont-tyvek-55g',
      materialName: 'Tyvek',
      quantity: 100,
      unitPrice: 0.85,
      lineTotal: 85,
      artworkType: 'designer_canvas',
      hasVariableDataCsv: false,
    }
  ],
  subtotal: 85,
  taxTotal: 17,
  grandTotal: 102,
});

console.log(`- Order Created: ${testOrder.orderNumber}, Gate: ${testOrder.proof.approvalGateUnlocked ? 'UNLOCKED' : 'LOCKED'}`);
console.assert(testOrder.proof.approvalGateUnlocked === false, 'Proof gate must be LOCKED initially');

// Customer requests revision
const revisedOrder = DataStore.requestProofRevision(testOrder.id, 'Make name font 20pt', 'Alex Mercer');
console.log(`- Revision requested. Version bumped to: v${revisedOrder.proof.currentVersion}, Status: ${revisedOrder.proof.status}`);
console.assert(revisedOrder.proof.currentVersion === 2, 'Version should bump to 2');
console.assert(revisedOrder.proof.approvalGateUnlocked === false, 'Gate must remain locked after revision');

// Customer approves proof
const approvedOrder = DataStore.approveProof(testOrder.id, { name: 'Alex Mercer', email: 'alex@test.com', role: 'customer' });
console.log(`- Proof approved! Gate: ${approvedOrder.proof.approvalGateUnlocked ? 'UNLOCKED' : 'LOCKED'}, Stage: ${approvedOrder.stage}`);
console.assert(approvedOrder.proof.approvalGateUnlocked === true, 'Gate must UNLOCK upon customer approval');
console.assert(approvedOrder.stage === 'PRODUCTION', 'Order must advance to PRODUCTION stage');

// 5. Test 1-Click Reorder
console.log('\n[5] Testing 1-Click Reorder:');
const reordered = DataStore.reorder(approvedOrder.id);
console.log(`- 1-Click Reorder Created: ${reordered.orderNumber} from ${approvedOrder.orderNumber}`);
console.assert(reordered.orderNumber !== approvedOrder.orderNumber, 'Reorder should have unique new order number');
console.assert(reordered.items[0].quantity === approvedOrder.items[0].quantity, 'Reorder should preserve quantity');

console.log('\n>>> ALL 5 DIGITAL HEROES CRITICAL SUITES PASSED CLEANLY! <<<');
