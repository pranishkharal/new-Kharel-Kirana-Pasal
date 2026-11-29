import { NextResponse } from 'next/server';
import { getProducts, upsertProduct, getCategories } from '@/lib/data-store';

export async function GET() {
  try {
    const products = await getProducts({ includeInactive: true });
    // Generate CSV string
    const headers = [
      'product_name',
      'nepali_name',
      'sku',
      'category',
      'description',
      'price',
      'discount_price',
      'unit',
      'stock_quantity',
      'low_stock_threshold',
      'is_featured',
      'is_active',
    ];

    const rows = products.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.nepali_name || '').replace(/"/g, '""')}"`,
      `"${p.sku}"`,
      `"${p.category_name || ''}"`,
      `"${(p.description || '').replace(/"/g, '""')}"`,
      p.price,
      p.discount_price ?? '',
      p.unit,
      p.stock_quantity,
      p.low_stock_threshold,
      p.is_featured ? 'true' : 'false',
      p.is_active ? 'true' : 'false',
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="new-kharel-kirana-products.csv"',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to export CSV' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { rows } = body; // Array of row objects from parsed CSV

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No records provided for import' },
        { status: 400 }
      );
    }

    const categories = await getCategories();
    const existingProducts = await getProducts({ includeInactive: true });
    const existingSkuMap = new Set(existingProducts.map((p) => p.sku.toLowerCase()));

    const results = {
      total: rows.length,
      successCount: 0,
      failedCount: 0,
      errors: [] as { rowNumber: number; sku?: string; reason: string }[],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2; // header is row 1

      const name = row.product_name?.trim();
      const sku = row.sku?.trim();
      const categoryName = row.category?.trim();
      const price = parseFloat(row.price);
      const unit = row.unit?.trim();
      const stock = parseInt(row.stock_quantity ?? '0', 10);

      // Validation 1: Required fields
      if (!name || !sku || !unit) {
        results.failedCount++;
        results.errors.push({
          rowNumber: rowNum,
          sku,
          reason: 'Missing required field (product_name, sku, or unit)',
        });
        continue;
      }

      // Validation 2: Price validity
      if (isNaN(price) || price < 0) {
        results.failedCount++;
        results.errors.push({
          rowNumber: rowNum,
          sku,
          reason: `Invalid price "${row.price}". Must be a non-negative number.`,
        });
        continue;
      }

      // Validation 3: Match Category
      let matchedCategory = categories.find(
        (c) =>
          c.name.toLowerCase() === categoryName?.toLowerCase() ||
          c.slug.toLowerCase() === categoryName?.toLowerCase()
      );

      if (!matchedCategory) {
        // Fallback to first category if unassigned
        matchedCategory = categories[0];
      }

      try {
        await upsertProduct({
          name,
          nepali_name: row.nepali_name?.trim() || undefined,
          sku,
          category_id: matchedCategory.id,
          description: row.description?.trim() || '',
          price,
          discount_price: row.discount_price ? parseFloat(row.discount_price) : null,
          unit,
          stock_quantity: isNaN(stock) ? 0 : Math.max(0, stock),
          low_stock_threshold: row.low_stock_threshold ? parseInt(row.low_stock_threshold, 10) : 5,
          is_featured: String(row.is_featured).toLowerCase() === 'true',
          is_active: String(row.is_active).toLowerCase() !== 'false',
        });

        results.successCount++;
      } catch (err: any) {
        results.failedCount++;
        results.errors.push({
          rowNumber: rowNum,
          sku,
          reason: err.message || 'Database error during insertion',
        });
      }
    }

    return NextResponse.json({ success: true, data: results });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Import failed' },
      { status: 500 }
    );
  }
}
