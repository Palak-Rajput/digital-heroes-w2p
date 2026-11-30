import { NextResponse } from 'next/server';
import { DataStore } from '@/lib/data-store';

export async function GET() {
  const analytics = DataStore.getAnalytics();
  return NextResponse.json(analytics);
}
