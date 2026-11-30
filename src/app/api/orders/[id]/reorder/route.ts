import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const newOrder = DataStore.reorder(id);

    if (!newOrder) {
      return NextResponse.json({ error: 'Original order not found' }, { status: 404 });
    }

    return NextResponse.json(newOrder, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to process re-order', details: err.message }, { status: 500 });
  }
}
