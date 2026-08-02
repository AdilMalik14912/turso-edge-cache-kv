/**
 * Turso Edge Cache KV — In-Memory LRU & Edge Connection Pooler for Turso / LibSQL
 * @author Adil Malik <dev.parceluncle@gmail.com>
 * @license MIT
 */

const crypto = require('crypto');

class TursoEdgeCacheKV {
  constructor(options = {}) {
    this.maxSize = options.maxSize || 500;
    this.defaultTTLMs = options.defaultTTLMs || 60000; // 60s
    this.cache = new Map();
    this.stats = { hits: 0, misses: 0, evictions: 0 };
  }

  _generateKey(sql, args = []) {
    const raw = `${sql}:${JSON.stringify(args)}`;
    return crypto.createHash('md5').update(raw).digest('hex');
  }

  set(sql, args, rows, ttlMs) {
    const key = this._generateKey(sql, args);
    const expiresAt = Date.now() + (ttlMs || this.defaultTTLMs);

    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
      this.stats.evictions++;
    }

    this.cache.set(key, { rows, expiresAt });
    return key;
  }

  get(sql, args) {
    const key = this._generateKey(sql, args);
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    // Refresh LRU position
    this.cache.delete(key);
    this.cache.set(key, entry);

    this.stats.hits++;
    return entry.rows;
  }

  invalidatePattern(pattern) {
    let count = 0;
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  clear() {
    this.cache.clear();
  }

  getStats() {
    const total = this.stats.hits + this.stats.misses;
    const hitRatio = total > 0 ? ((this.stats.hits / total) * 100).toFixed(1) + '%' : '0%';
    return { ...this.stats, size: this.cache.size, hitRatio };
  }
}

module.exports = TursoEdgeCacheKV;
