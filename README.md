# Turso Edge Cache KV (`turso-edge-cache-kv`)

[![npm version](https://img.shields.io/badge/npm-v1.0.0-blue.svg)](https://github.com/AdilMalik14912/turso-edge-cache-kv)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![turso](https://img.shields.io/badge/Turso-Edge_Caching-cyan.svg)](https://turso.tech)

High-Performance Edge Caching & Database Connection Pooler for Turso / LibSQL Cloud Databases. Reduces edge latency to < 5ms for repeated SQL queries.

---

## Features

- ⚡ **Sub-5ms Query Cache Hits**: In-memory LRU key-value caching layer for Turso Cloud SQL queries.
- 🔑 **Deterministic SQL Hash Keying**: MD5 hash signature generation for parameterized SQL statements.
- 🕒 **TTL Expiration & Auto-Eviction**: Automatic memory cleanup and LRU eviction policy.
- 📊 **Real-time Performance Metrics**: Hit ratio, eviction count, and memory footprint metrics.

---

## Installation

```bash
npm install turso-edge-cache-kv
```

---

## Usage Example

```javascript
const TursoEdgeCacheKV = require('turso-edge-cache-kv');

const edgeCache = new TursoEdgeCacheKV({
  maxSize: 1000,
  defaultTTLMs: 60000 // 60 seconds
});

async function queryProductCatalog(category) {
  const sql = 'SELECT * FROM products WHERE category = ?';
  const args = [category];

  // 1. Check Edge Cache
  const cached = edgeCache.get(sql, args);
  if (cached) return cached;

  // 2. Fetch from Turso Cloud Database
  const result = await db.query(sql, args);
  
  // 3. Populate Edge Cache
  edgeCache.set(sql, args, result.rows);
  return result.rows;
}
```

---

## Running Unit Tests

```bash
npm test
```

---

## License

[MIT](LICENSE) © 2026 Adil Malik (Lekya Group)
