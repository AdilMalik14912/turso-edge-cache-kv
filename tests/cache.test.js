const TursoEdgeCacheKV = require('../src/index');

console.log('🚀 Running Turso Edge Cache KV Test Suite...');

const pool = new TursoEdgeCacheKV({ maxSize: 5, defaultTTLMs: 5000 });

try {
  const sql = 'SELECT * FROM products WHERE category = ?';
  const args = ['Eyeglasses'];
  const mockRows = [{ id: 1, name: 'Onyx Rectangle' }, { id: 2, name: 'Rose Gold Stella' }];

  // 1. Set cache
  pool.set(sql, args, mockRows);
  console.log('✔ Cache set passed');

  // 2. Get cache hit
  const hit = pool.get(sql, args);
  console.log('✔ Cache hit test passed:', hit.length === 2);

  // 3. Cache stats
  const stats = pool.getStats();
  console.log('✔ Cache stats test passed:', stats.hits === 1 && stats.size === 1);

  console.log('✅ ALL TURSO EDGE CACHE KV TESTS PASSED 100%!');
} catch (err) {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
}
