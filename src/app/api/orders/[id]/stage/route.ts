import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { OrderStage } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { stage, notes } = body;

    if (!stage) {
      return NextResponse.json({ error: 'Stage is required' }, { status: 400 });
    }

    const updated = DataStore.updateOrderStage(id, stage as OrderStage, notes);
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update order stage', details: err.message }, { status: 500 });
  }
}
