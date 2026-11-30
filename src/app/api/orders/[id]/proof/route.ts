import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { UserRole } from '@/types';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { action, actorName, actorEmail, actorRole, notes, customerNotes } = body;

    if (action === 'approve') {
      const updated = DataStore.approveProof(
        id,
        {
          name: actorName || 'Customer',
          email: actorEmail || 'customer@digitalheroes.co.in',
          role: (actorRole as UserRole) || 'customer',
        },
        notes
      );

      if (!updated) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, order: updated });
    }

    if (action === 'request_revision') {
      if (!customerNotes) {
        return NextResponse.json({ error: 'customerNotes is required for revision requests' }, { status: 400 });
      }

      const updated = DataStore.requestProofRevision(
        id,
        customerNotes,
        actorName || 'Customer'
      );

      if (!updated) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, order: updated });
    }

    return NextResponse.json({ error: 'Invalid action. Must be "approve" or "request_revision"' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to process proof action', details: err.message }, { status: 500 });
  }
}
