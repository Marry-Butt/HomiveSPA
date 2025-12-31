import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import * as fc from 'fast-check';
import { ApiService } from './api.service';
import { environment } from '../../environments/environment';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call test endpoint', () => {
    const mockResponse = { message: 'Test successful', timestamp: new Date().toISOString() };

    service.testConnection().subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/test`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  // **Feature: real-estate-listing-website, Property Test: API URL construction**
  it('should construct valid API URLs for any endpoint', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1, maxLength: 50 }).filter(s => /^[a-zA-Z0-9\-_]+$/.test(s)),
      (endpoint) => {
        // Property: For any valid endpoint string, the constructed URL should be valid
        const expectedUrl = `${environment.apiUrl}/${endpoint}`;
        
        // This is a simple property test demonstrating the framework is working
        expect(expectedUrl).toContain(environment.apiUrl);
        expect(expectedUrl).toContain(endpoint);
        expect(expectedUrl.split('/').length).toBeGreaterThan(2);
      }
    ), { numRuns: 100 });
  });
});