import { NextResponse } from 'next/server';
import { getShopSettings } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getShopSettings();
    return NextResponse.json(
      {
        status: 'ok',
        service: 'new-kharel-kirana-pasal',
        accepting_orders: Boolean(settings?.is_accepting_orders),
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      {
        status: 'degraded',
        service: 'new-kharel-kirana-pasal',
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
