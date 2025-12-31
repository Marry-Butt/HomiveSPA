import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, retry, delay } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Property, PropertySearchFilter, CreatePropertyRequest, UpdatePropertyRequest } from '../models/property.interface';
import { BlogArticle, BlogArticleList, CreateBlogArticle } from '../models/blog.interface';
import { CacheService } from './cache.service';
import { LoadingService } from './loading.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private cacheService: CacheService,
    private loadingService: LoadingService,
    private notificationService: NotificationService
  ) { }

  // Utility method to create headers that skip loading indicator
  private getBackgroundHeaders(): HttpHeaders {
    return new HttpHeaders().set('X-Skip-Loading', 'true');
  }

  // Utility method to handle retryable operations
  private withRetry<T>(operation: Observable<T>, retries: number = 2): Observable<T> {
    return operation.pipe(
      retry({
        count: retries,
        delay: 1000 // Simple 1 second delay
      }),
      catchError(error => {
        // Show retry notification for retryable errors
        if (error.status === 0 || (error.status >= 500 && error.status < 600)) {
          this.notificationService.showRetryableError(
            'Operation failed. Network or server error.',
            () => this.withRetry(operation, 1).subscribe()
          );
        }
        return throwError(() => error);
      })
    );
  }

  testConnection(): Observable<any> {
    return this.http.get(`${this.apiUrl}/test`);
  }

  // Property endpoints
  getProperties(filter?: PropertySearchFilter): Observable<Property[]> {
    if (!filter) {
      return this.cacheService.getOrSet(
        'properties-all',
        () => this.http.get<Property[]>(`${this.apiUrl}/properties`),
        2 * 60 * 1000 // Cache for 2 minutes
      );
    }

    let params = new HttpParams();
    
    if (filter.location) params = params.set('location', filter.location);
    if (filter.minPrice !== undefined) params = params.set('minPrice', filter.minPrice.toString());
    if (filter.maxPrice !== undefined) params = params.set('maxPrice', filter.maxPrice.toString());
    if (filter.type !== undefined) params = params.set('type', filter.type.toString());
    if (filter.listingType !== undefined) params = params.set('listingType', filter.listingType.toString());
    if (filter.bedrooms !== undefined) params = params.set('bedrooms', filter.bedrooms.toString());
    if (filter.bathrooms !== undefined) params = params.set('bathrooms', filter.bathrooms.toString());
    if (filter.minArea !== undefined) params = params.set('minArea', filter.minArea.toString());
    if (filter.maxArea !== undefined) params = params.set('maxArea', filter.maxArea.toString());
    
    // Create cache key from search parameters
    const cacheKey = `properties-filtered-${params.toString()}`;
    
    return this.cacheService.getOrSet(
      cacheKey,
      () => this.http.get<Property[]>(`${this.apiUrl}/properties`, { params }),
      1 * 60 * 1000 // Cache filtered results for 1 minute
    );
  }

  getProperty(id: number): Observable<Property> {
    return this.cacheService.getOrSet(
      `property-${id}`,
      () => this.http.get<Property>(`${this.apiUrl}/properties/${id}`),
      5 * 60 * 1000 // Cache for 5 minutes
    );
  }

  searchProperties(filter: PropertySearchFilter): Observable<Property[]> {
    let params = new HttpParams();
    
    if (filter.location) params = params.set('location', filter.location);
    if (filter.minPrice !== undefined) params = params.set('minPrice', filter.minPrice.toString());
    if (filter.maxPrice !== undefined) params = params.set('maxPrice', filter.maxPrice.toString());
    if (filter.type !== undefined) params = params.set('type', filter.type.toString());
    
    // Create cache key from search parameters
    const cacheKey = `properties-search-${params.toString()}`;
    
    return this.cacheService.getOrSet(
      cacheKey,
      () => this.http.get<Property[]>(`${this.apiUrl}/properties/search`, { params }),
      1 * 60 * 1000 // Cache search results for 1 minute
    );
  }

  getUserProperties(userId: number): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/properties/user/${userId}`);
  }

  createProperty(property: CreatePropertyRequest): Observable<Property> {
    return this.loadingService.withLoading(
      this.withRetry(
        this.http.post<Property>(`${this.apiUrl}/properties`, property)
      ).pipe(
        tap(() => {
          this.invalidatePropertyCache();
          this.notificationService.showFormSuccess('created');
        })
      ),
      'Creating property...'
    );
  }

  updateProperty(id: number, property: UpdatePropertyRequest): Observable<Property> {
    return this.loadingService.withLoading(
      this.withRetry(
        this.http.put<Property>(`${this.apiUrl}/properties/${id}`, property)
      ).pipe(
        tap(() => {
          this.invalidatePropertyCache(id);
          this.notificationService.showFormSuccess('updated');
        })
      ),
      'Updating property...'
    );
  }

  deleteProperty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/properties/${id}`);
  }

  // Image endpoints
  uploadPropertyImage(propertyId: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('propertyId', propertyId.toString());
    
    return this.loadingService.withProgress(
      this.http.post(`${this.apiUrl}/images/upload`, formData).pipe(
        tap(() => {
          this.invalidatePropertyCache(propertyId);
          this.notificationService.showSuccess('Image uploaded successfully!');
        })
      ),
      `Uploading ${file.name}...`,
      (progress) => {
        // Progress callback for file upload
        console.log(`Upload progress: ${progress}%`);
      }
    );
  }

  deletePropertyImage(imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/images/${imageId}`);
  }

  // Contact endpoints
  submitContactForm(contactData: any): Observable<any> {
    return this.loadingService.withLoading(
      this.withRetry(
        this.http.post(`${this.apiUrl}/contact/submit`, contactData)
      ).pipe(
        tap(() => {
          this.notificationService.showSuccess('Your message has been sent successfully!');
        })
      ),
      'Sending message...'
    );
  }

  // Blog endpoints
  getBlogArticles(): Observable<BlogArticle[]> {
    return this.cacheService.getOrSet(
      'blog-articles-all',
      () => this.http.get<BlogArticle[]>(`${this.apiUrl}/blog`),
      5 * 60 * 1000 // Cache for 5 minutes
    );
  }

  getBlogArticlesByCategory(category: string): Observable<BlogArticle[]> {
    return this.cacheService.getOrSet(
      `blog-articles-category-${category}`,
      () => this.http.get<BlogArticle[]>(`${this.apiUrl}/blog/category/${category}`),
      5 * 60 * 1000 // Cache for 5 minutes
    );
  }

  getBlogArticle(id: number): Observable<BlogArticle> {
    return this.cacheService.getOrSet(
      `blog-article-${id}`,
      () => this.http.get<BlogArticle>(`${this.apiUrl}/blog/${id}`),
      10 * 60 * 1000 // Cache for 10 minutes
    );
  }

  getBlogCategories(): Observable<string[]> {
    return this.cacheService.getOrSet(
      'blog-categories',
      () => this.http.get<string[]>(`${this.apiUrl}/blog/categories`),
      15 * 60 * 1000 // Cache for 15 minutes
    );
  }

  createBlogArticle(article: CreateBlogArticle): Observable<BlogArticle> {
    return this.http.post<BlogArticle>(`${this.apiUrl}/blog`, article);
  }

  // Cache management methods
  invalidatePropertyCache(propertyId?: number): void {
    if (propertyId) {
      this.cacheService.remove(`property-${propertyId}`);
    }
    this.cacheService.remove('properties-all');
    this.cacheService.removeByPattern(/^properties-search-/);
  }

  invalidateBlogCache(): void {
    this.cacheService.removeByPattern(/^blog-/);
  }

  clearAllCache(): void {
    this.cacheService.clear();
  }
}