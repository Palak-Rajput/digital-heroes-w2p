import { NextRequest, NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';
import { OrderStage, ProductDivisionId } from '@/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get('customerId') || undefined;
  const customerEmail = searchParams.get('customerEmail') || undefined;
  const stage = (searchParams.get('stage') as OrderStage) || undefined;
  const division = (searchParams.get('division') as ProductDivisionId) || undefined;
  const search = searchParams.get('search') || undefined;

  const orders = DataStore.getOrders(customerId, { stage, division, search, customerEmail });
  return NextResponse.json(orders);
}

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();
    const newOrder = DataStore.createOrder(orderData);
    return NextResponse.json(newOrder, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create order', details: err.message }, { status: 500 });
  }
}
