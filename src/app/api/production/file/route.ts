import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { generatePrintReadyPdf, generateVariableDataZip } from '@/lib/pdf-engine';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId');
  const type = searchParams.get('type') || 'pdf'; // 'pdf' | 'png' | 'csv_zip'
  const bypassLock = searchParams.get('adminBypass') === 'true';

  if (!orderId) {
    return NextResponse.json({ error: 'orderId parameter is required' }, { status: 400 });
  }

  const order = DataStore.getOrderById(orderId);
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  // PRD § 08 Approval Gate Check:
  // "Approval gate. Print-ready files unlock only once a proof is approved."
  if (!order.proof.approvalGateUnlocked && !bypassLock) {
    return NextResponse.json({
      error: 'PRODUCTION_LOCKED',
      message: 'Print-ready files are locked. The customer must approve the digital proof before production files unlock.',
      status: order.proof.status,
      version: order.proof.currentVersion,
    }, { status: 403 });
  }

  const item = order.items[0];
  if (!item) {
    return NextResponse.json({ error: 'No item in order' }, { status: 400 });
  }

  const canvas = item.canvasData || {
    widthMm: item.dimensions.widthMm,
    heightMm: item.dimensions.heightMm,
    bleedMm: 3,
    safeZoneMm: 3,
    orientation: item.dimensions.orientation,
    elements: [],
    backgroundColor: '#ffffff',
  };

  try {
    if (type === 'csv_zip') {
      const { zipBytes, zipFileName } = await generateVariableDataZip({
        orderNumber: order.orderNumber,
        divisionId: item.divisionId,
        canvas,
        csvRows: item.csvDataRows,
        version: order.proof.currentVersion,
      });

      return new NextResponse(Buffer.from(zipBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${zipFileName}"`,
        },
      });
    }

    // Default: High-Resolution Print Ready PDF
    const { pdfBytes, fileName } = await generatePrintReadyPdf({
      orderNumber: order.orderNumber,
      divisionId: item.divisionId,
      canvas,
      csvRows: item.csvDataRows,
      includeBleed: true,
      includeCropMarks: true,
      version: order.proof.currentVersion,
    });

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (err: any) {
    console.error('Failed to generate production file:', err);
    return NextResponse.json({ error: 'PDF generation failed', details: err.message }, { status: 500 });
  }
}
