// ============================================================================
// SYSTEM VERIFICATION & INTEGRATION TEST RUNNER
// NEW KHAREL KIRANA PASAL
// ============================================================================

import fs from 'fs';
import http from 'http';
import { spawn, execSync } from 'child_process';
import path from 'path';

const PORT = 3005;
const BASE_URL = `http://localhost:${PORT}`;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(urlPath, options = {}) {
  const url = `${BASE_URL}${urlPath}`;
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

async function runTests() {
  console.log('--- STARTING COMPREHENSIVE INTEGRATION & SECURITY TESTS ---');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Verify Shop Settings
    console.log('\nTest Suite 1: Shop Settings & Identity');
    const settingsRes = await request('/api/settings');
    assert(settingsRes.status === 200, 'Settings endpoint returns HTTP 200');
    assert(settingsRes.data?.data?.shop_name === 'New Kharel Kirana Pasal', 'Shop name is New Kharel Kirana Pasal');
    assert(settingsRes.data?.data?.phone === '9848113881', 'Shop phone number is 9848113881');
    assert(settingsRes.data?.data?.currency === 'NPR', 'Currency is NPR (रु.)');
    assert(settingsRes.data?.data?.address.includes('Beluwa, Dang'), 'Physical address is Beluwa, Dang');

    // 2. Verify Categories
    console.log('\nTest Suite 2: Category Compliance (No Dairy, No Clothes, No Fresh Produce)');
    const catRes = await request('/api/categories');
    assert(catRes.status === 200, 'Categories endpoint returns HTTP 200');
    const categories = catRes.data?.data || [];
    assert(categories.length >= 8, `Found ${categories.length} active categories`);

    const hasDairy = categories.some((c) => c.slug.includes('dairy') || c.name.toLowerCase().includes('dairy'));
    const hasClothes = categories.some((c) => c.slug.includes('cloth') || c.name.toLowerCase().includes('shoe'));
    const hasFruits = categories.some((c) => c.slug.includes('fruit') || c.slug.includes('vegetable'));
    assert(!hasDairy, 'Strictly zero dairy categories');
    assert(!hasClothes, 'Strictly zero clothing/footwear categories');
    assert(!hasFruits, 'Strictly zero fresh fruits/vegetable categories');

    // 3. Verify Products & Initial Stock
    console.log('\nTest Suite 3: Product Catalog & Pricing Integrity');
    const prodRes = await request('/api/products');
    assert(prodRes.status === 200, 'Products endpoint returns HTTP 200');
    const products = prodRes.data?.data || [];
    assert(products.length >= 15, `Found ${products.length} products loaded in database`);

    const sampleProduct = products[0];
    const initialStock = sampleProduct.stock_quantity;
    console.log(`  Selected test product: "${sampleProduct.name}" (SKU: ${sampleProduct.sku}, Stock: ${initialStock})`);

    // 4. Place Pickup Order (Anti-Tamper & Atomic Stock Decrement)
    console.log('\nTest Suite 4: Shop Pickup Checkout & Server-Side Atomic Stock Decrement');
    const orderPayload = {
      customer_name: 'Subash Sharma',
      customer_phone: '9848113881',
      customer_notes: 'Will collect by 4:00 PM',
      items: [
        { product_id: sampleProduct.id, quantity: 2 }
      ]
    };

    const orderRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    assert(orderRes.status === 201, 'Order created successfully with HTTP 201');
    const createdOrder = orderRes.data?.data;
    assert(createdOrder?.order_number.startsWith('NKP-'), `Generated unique order number: ${createdOrder?.order_number}`);
    assert(createdOrder?.payment_method === 'CASH_AT_SHOP', 'Payment method is strictly CASH_AT_SHOP');
    assert(createdOrder?.payment_status === 'unpaid', 'Initial payment status is unpaid at order time');
    assert(createdOrder?.status === 'pending', 'Initial fulfillment status is pending');

    // Verify atomic stock deduction
    const updatedProdRes = await request(`/api/products/${sampleProduct.id}`);
    const updatedStock = updatedProdRes.data?.data?.stock_quantity;
    assert(updatedStock === initialStock - 2, `Stock correctly decremented from ${initialStock} to ${updatedStock}`);

    // 5. Order Tracking by Number
    console.log('\nTest Suite 5: Customer Order Tracking');
    const trackRes = await request(`/api/orders/track?number=${createdOrder.order_number}`);
    assert(trackRes.status === 200, 'Customer order tracking returned HTTP 200');
    assert(trackRes.data?.data?.customer_name === 'Subash Sharma', 'Order tracking returns correct customer name');
    assert(trackRes.data?.data?.items?.length === 1, 'Order contains correct item snapshot');

    // 6. Owner Order Status Lifecycle & Cash Payment Recording
    console.log('\nTest Suite 6: Counter Operations & Payment Recording');
    const preparingRes = await request(`/api/orders/${createdOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ready_for_pickup', notes: 'Packed and waiting at counter' })
    });
    assert(preparingRes.status === 200, 'Staff marked order as ready_for_pickup');

    const paymentRes = await request(`/api/orders/${createdOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: 'paid' })
    });
    assert(paymentRes.status === 200, 'Cashier recorded physical cash payment');
    assert(paymentRes.data?.data?.payment_status === 'paid', 'Order payment status updated to paid');

    // 7. Security: Attempt Invalid Order (Empty cart / negative stock)
    console.log('\nTest Suite 7: Security & Input Validation Defense');
    const invalidPhoneRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Test',
        customer_phone: '123', // Invalid phone
        items: [{ product_id: sampleProduct.id, quantity: 1 }]
      })
    });
    assert(invalidPhoneRes.status === 400, 'Invalid phone number rejected by server validation');

    const excessiveQtyRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Test',
        customer_phone: '9848113881',
        items: [{ product_id: sampleProduct.id, quantity: 999999 }] // Excessive quantity
      })
    });
    assert(excessiveQtyRes.status === 400, 'Overselling beyond available stock rejected by server');

    // 8. Dashboard Analytics & Stats
    console.log('\nTest Suite 8: Owner Dashboard Analytics');
    const statsRes = await request('/api/admin/stats');
    assert(statsRes.status === 200, 'Admin metrics endpoint returned HTTP 200');
    assert(statsRes.data?.data?.totalOrders >= 1, `Total orders metric updated: ${statsRes.data?.data?.totalOrders}`);

    // 9. Mobile Banking Checkout & Phone-Based Order Tracking
    console.log('\nTest Suite 9: Mobile Banking Option & Phone Tracking');
    const mbRes = await request('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Sita Oli',
        customer_phone: '9848113881',
        payment_method: 'MOBILE_BANKING',
        payment_bank_name: 'Global IME Bank',
        payment_reference: 'GIME-998877',
        items: [{ product_id: sampleProduct.id, quantity: 2 }]
      })
    });
    assert(mbRes.status === 201, `Mobile Banking order created with HTTP 201 (got ${mbRes.status}: ${mbRes.data?.message || 'ok'})`);
    const mbOrder = mbRes.data?.data;
    assert(mbOrder?.payment_method === 'MOBILE_BANKING', 'Order saved payment_method as MOBILE_BANKING');
    assert(mbOrder?.payment_status === 'pending_verification', 'Mobile Banking with Ref sets payment_status to pending_verification');
    assert(mbOrder?.payment_reference === 'GIME-998877', 'Transaction reference recorded accurately');

    const verifyMbRes = await request(`/api/orders/${mbOrder.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: 'paid' })
    });
    assert(verifyMbRes.status === 200 && verifyMbRes.data?.data?.payment_status === 'paid', 'Owner verified Mobile Banking payment to paid');

    const phoneTrackRes = await request('/api/orders/track?query=9848113881');
    assert(phoneTrackRes.status === 200, 'Tracking by 10-digit Nepal phone number returned HTTP 200');
    assert((phoneTrackRes.data?.orders?.length || 0) >= 2, `Phone tracking returned ${phoneTrackRes.data?.orders?.length} matching orders`);

    // 10. Specific Customer Payment Ledger & Payment QR Upload
    console.log('\nTest Suite 10: Customer Payment Ledger & QR Upload API');
    const custLedgerRes = await request('/api/admin/customers?search=9848113881');
    assert(custLedgerRes.status === 200, 'Customer payment ledger endpoint returned HTTP 200');
    const custSummary = custLedgerRes.data?.data?.[0];
    assert(custSummary?.phone === '9848113881', 'Customer ledger grouped orders by phone number');
    assert(custSummary?.total_orders >= 2 && custSummary?.total_paid > 0, `Ledger tallied ${custSummary?.total_orders} orders and Rs. ${custSummary?.total_paid} paid`);

    const refSearchRes = await request('/api/admin/customers?search=GIME-998877');
    assert(refSearchRes.status === 200 && refSearchRes.data?.data?.length === 1, 'Customer ledger searchable by Mobile Banking reference ID');

    // Invalid QR upload rejection
    const badForm = new FormData();
    badForm.append('file', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badQrRes = await fetch(`${BASE_URL}/api/admin/upload-qr`, { method: 'POST', body: badForm });
    assert(badQrRes.status === 400, 'QR upload rejects non-image files with HTTP 400');

    // Valid QR upload (1x1 PNG) & cleanup
    const pngBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
    const goodForm = new FormData();
    goodForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-qr.png');
    const goodQrRes = await fetch(`${BASE_URL}/api/admin/upload-qr`, { method: 'POST', body: goodForm });
    const goodQrData = await goodQrRes.json();
    assert(goodQrRes.status === 200 && goodQrData?.url?.includes('/images/payment-qr.png'), 'QR upload accepted PNG and saved URL in settings');
    await fetch(`${BASE_URL}/api/admin/upload-qr`, { method: 'DELETE' });

    console.log(`\n========================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      throw new Error(`${failed} test assertion(s) failed`);
    }
  } catch (error) {
    console.error('Test execution error:', error);
    throw error;
  }
}

const realRoot = fs.realpathSync(process.cwd());
const dbPath = path.join(realRoot, 'data', 'db.json');
const dbBackup = fs.existsSync(dbPath) ? fs.readFileSync(dbPath, 'utf-8') : null;

// Start temporary Next.js server via scripts/run-next.js (no shell:true so cleanup works cleanly)
const serverProcess = spawn(process.execPath, [path.join(realRoot, 'scripts', 'run-next.js'), 'start', '-p', String(PORT)], {
  cwd: process.cwd(),
  stdio: 'inherit'
});

function stopServer() {
  if (!serverProcess.pid) return;
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /pid ${serverProcess.pid} /T /F`, { stdio: 'ignore' });
    } else {
      serverProcess.kill('SIGTERM');
    }
  } catch {}
}

async function main() {
  console.log(`Waiting for Next.js production server on port ${PORT}...`);
  let isReady = false;
  for (let i = 0; i < 30; i++) {
    await sleep(1000);
    try {
      const res = await fetch(`http://localhost:${PORT}/api/settings`);
      if (res.ok) {
        isReady = true;
        break;
      }
    } catch {}
  }

  if (!isReady) {
    console.error('Server failed to start in time.');
    stopServer();
    process.exit(1);
  }

  try {
    await runTests();
  } catch {
    process.exitCode = 1;
  } finally {
    console.log('Shutting down test server...');
    stopServer();
    if (dbBackup !== null) {
      fs.writeFileSync(dbPath, dbBackup, 'utf-8');
    } else if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
  }
}

main();
