import { NextResponse } from 'next/server';
import { getProducts, upsertProduct, getCategories } from '@/lib/data-store';
import { logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { escapeCsvCell, sanitizeText } from '@/lib/sanitize';
import { getClientIp } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;

  try {
    const products = await getProducts({ includeInactive: true });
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
      escapeCsvCell(p.name),
      escapeCsvCell(p.nepali_name || ''),
      escapeCsvCell(p.sku),
      escapeCsvCell(p.category_name || ''),
      escapeCsvCell(p.description || ''),
      p.price,
      p.discount_price ?? '',
      escapeCsvCell(p.unit),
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
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const { rows } = body;

    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 2000) {
      return NextResponse.json(
        { success: false, message: 'Provide between 1 and 2000 records for import' },
        { status: 400 }
      );
    }

    const categories = await getCategories();

    const results = {
      total: rows.length,
      successCount: 0,
      failedCount: 0,
      errors: [] as { rowNumber: number; sku?: string; reason: string }[],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;

      const name = sanitizeText(row.product_name, 120);
      const sku = sanitizeText(row.sku, 40);
      const categoryName = sanitizeText(row.category, 80);
      const price = parseFloat(row.price);
      const unit = sanitizeText(row.unit, 30);
      const stock = parseInt(row.stock_quantity ?? '0', 10);

      if (!name || !sku || !unit) {
        results.failedCount++;
        results.errors.push({
          rowNumber: rowNum,
          sku,
          reason: 'Missing required field (product_name, sku, or unit)',
        });
        continue;
      }

      if (isNaN(price) || price < 0) {
        results.failedCount++;
        results.errors.push({
          rowNumber: rowNum,
          sku,
          reason: `Invalid price "${row.price}". Must be a non-negative number.`,
        });
        continue;
      }

      const rawDiscount = row.discount_price !== undefined && row.discount_price !== null
        ? String(row.discount_price).trim()
        : '';
      let parsedDiscount: number | null = null;
      if (rawDiscount !== '') {
        parsedDiscount = parseFloat(rawDiscount);
        if (isNaN(parsedDiscount) || parsedDiscount < 0 || parsedDiscount >= price) {
          results.failedCount++;
          results.errors.push({
            rowNumber: rowNum,
            sku,
            reason: `Invalid discount_price "${row.discount_price}". Must be non-negative and below regular price.`,
          });
          continue;
        }
      }

      let matchedCategory = categories.find(
        (c) =>
          c.name.toLowerCase() === categoryName.toLowerCase() ||
          c.slug.toLowerCase() === categoryName.toLowerCase()
      );
      if (!matchedCategory) matchedCategory = categories[0];

      try {
        await upsertProduct({
          name,
          nepali_name: sanitizeText(row.nepali_name, 120) || undefined,
          sku,
          category_id: matchedCategory.id,
          description: sanitizeText(row.description, 500),
          price,
          discount_price: parsedDiscount,
          unit,
          stock_quantity: isNaN(stock) ? 0 : Math.max(0, stock),
          low_stock_threshold: row.low_stock_threshold ? Math.max(0, parseInt(row.low_stock_threshold, 10)) : 5,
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

    logSecurityEvent({
      event: 'CSV_BULK_IMPORT',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Imported ${results.successCount}/${results.total} rows (${results.failedCount} failed).`,
      severity: 'info',
    });

    return NextResponse.json({ success: true, data: results });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Import failed' },
      { status: 500 }
    );
  }
}
