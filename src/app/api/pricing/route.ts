import { NextRequest, NextResponse } from 'next/server';
import { calculateLivePrice } from '@/lib/pricing';
import { ProductDivisionId } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { divisionId, widthMm, heightMm, quantity, materialId, finishOption } = body;

    if (!divisionId || !widthMm || !heightMm || !quantity) {
      return NextResponse.json({ error: 'Missing required configuration parameters' }, { status: 400 });
    }

    const calculation = calculateLivePrice(
      divisionId as ProductDivisionId,
      Number(widthMm),
      Number(heightMm),
      Number(quantity),
      materialId,
      finishOption
    );

    return NextResponse.json(calculation);
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to calculate price', details: err.message }, { status: 500 });
  }
}
