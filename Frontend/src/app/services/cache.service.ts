import { Injectable } from '@angular/core';
import { Observable, of, shareReplay, tap } from 'rxjs';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly DEFAULT_CACHE_TIME = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Clean up expired cache entries every 10 minutes
    setInterval(() => this.cleanupExpiredEntries(), 10 * 60 * 1000);
  }

  // Get cached data or execute the provided function
  getOrSet<T>(
    key: string, 
    dataProvider: () => Observable<T>, 
    cacheTimeMs: number = this.DEFAULT_CACHE_TIME
  ): Observable<T> {
    const cached = this.get<T>(key);
    
    if (cached) {
      return of(cached);
    }

    return dataProvider().pipe(
      tap(data => this.set(key, data, cacheTimeMs)),
      shareReplay(1)
    );
  }

  // Get cached data
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.timestamp + entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  // Set cached data
  set<T>(key: string, data: T, cacheTimeMs: number = this.DEFAULT_CACHE_TIME): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiry: cacheTimeMs
    };
    
    this.cache.set(key, entry);
  }

  // Remove specific cache entry
  remove(key: string): void {
    this.cache.delete(key);
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
  }

  // Remove entries that match a pattern
  removeByPattern(pattern: RegExp): void {
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  // Clean up expired entries
  private cleanupExpiredEntries(): void {
    const now = Date.now();
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.timestamp + entry.expiry) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache statistics
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}