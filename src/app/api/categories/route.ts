import { NextResponse } from 'next/server';
import { getCategories } from '@/lib/data-store';

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({ success: true, data: categories });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to load categories' },
      { status: 500 }
    );
  }
}
