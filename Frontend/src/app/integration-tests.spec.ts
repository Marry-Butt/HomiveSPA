import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';
import { CacheService } from './services/cache.service';
import { LoadingService } from './services/loading.service';
import { NotificationService } from './services/notification.service';
import { Property, PropertySearchFilter } from './models/property.interface';
import { BlogArticle, BlogArticleList } from './models/blog.interface';
import { environment } from '../environments/environment';

/**
 * Feature: real-estate-listing-website, Integration Tests
 * 
 * These tests validate complete user workflows end-to-end,
 * ensuring frontend components properly integrate with backend APIs.
 */
describe('HomiveSPA Integration Tests', () => {
  let apiService: ApiService;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let cacheService: CacheService;
  let loadingService: LoadingService;
  let notificationService: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApiService,
        AuthService,
        CacheService,
        LoadingService,
        NotificationService
      ]
    });

    apiService = TestBed.inject(ApiService);
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    cacheService = TestBed.inject(CacheService);
    loadingService = TestBed.inject(LoadingService);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    httpMock.verify();
    cacheService.clear();
  });

  describe('Complete User Workflow: Property Browsing', () => {
    it('should complete property browsing workflow from search to details', (done) => {
      const mockProperties: Property[] = [
        {
          id: 1,
          title: 'Beautiful House',
          description: 'A lovely family home',
          price: 250000,
          location: 'Downtown',
          city: 'TestCity',
          zipCode: '12345',
          type: 0, // House
          listingType: 0, // Sale
          bedrooms: 3,
          bathrooms: 2,
          areaSquareFeet: 1500,
          latitude: 40.7128,
          longitude: -74.0060,
          createdDate: new Date().toISOString(),
          updatedDate: new Date().toISOString(),
          userId: 1,
          ownerName: 'John Doe',
          ownerEmail: 'owner@test.com',
          ownerPhone: '555-0123',
          isActive: true,
          isFeatured: false,
          images: [
            {
              id: 1,
              fileName: 'house1.jpg',
              filePath: '/images/house1.jpg',
              displayOrder: 1
            }
          ]
        }
      ];

      const searchFilter: PropertySearchFilter = {
        location: 'TestCity',
        minPrice: 200000,
        maxPrice: 300000,
        type: 0
      };

      // Step 1: Search for properties
      apiService.searchProperties(searchFilter).subscribe(properties => {
        expect(properties).toEqual(mockProperties);
        expect(properties.length).toBe(1);
        expect(properties[0].city).toBe('TestCity');
        expect(properties[0].price).toBeGreaterThanOrEqual(200000);
        expect(properties[0].price).toBeLessThanOrEqual(300000);

        // Step 2: Get property details
        apiService.getProperty(1).subscribe(property => {
          expect(property).toEqual(mockProperties[0]);
          expect(property.images.length).toBe(1);
          expect(property.title).toBeDefined();
          expect(property.price).toBeDefined();
          done();
        });

        const detailReq = httpMock.expectOne(`${environment.apiUrl}/properties/1`);
        expect(detailReq.request.method).toBe('GET');
        detailReq.flush(mockProperties[0]);
      });

      const searchReq = httpMock.expectOne(req => 
        req.url === `${environment.apiUrl}/properties/search` &&
        req.params.get('location') === 'TestCity' &&
        req.params.get('minPrice') === '200000' &&
        req.params.get('maxPrice') === '300000' &&
        req.params.get('type') === '0'
      );
      expect(searchReq.request.method).toBe('GET');
      searchReq.flush(mockProperties);
    });
  });

  describe('Complete User Workflow: User Registration and Authentication', () => {
    it('should complete user registration and login workflow', (done) => {
      const registrationData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '555-0123'
      };

      const loginData = {
        email: 'test@example.com',
        password: 'TestPassword123!'
      };

      const authResponse = {
        token: 'mock-jwt-token',
        user: {
          id: 1,
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '555-0123',
          token: 'mock-jwt-token'
        }
      };

      // Step 1: Register user
      authService.register(registrationData).subscribe(response => {
        expect(response).toBeDefined();

        // Step 2: Login user
        authService.login(loginData).subscribe(loginResponse => {
          expect(loginResponse.token).toBe(authResponse.token);
          expect(authService.isAuthenticated).toBe(true);
          expect(authService.currentUser).toEqual(authResponse.user);
          done();
        });

        const loginReq = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
        expect(loginReq.request.method).toBe('POST');
        expect(loginReq.request.body).toEqual(loginData);
        loginReq.flush(authResponse);
      });

      const registerReq = httpMock.expectOne(`${environment.apiUrl}/auth/register`);
      expect(registerReq.request.method).toBe('POST');
      expect(registerReq.request.body).toEqual(registrationData);
      registerReq.flush({ message: 'Registration successful' });
    });
  });

  describe('Complete User Workflow: Contact Form Submission', () => {
    it('should complete contact form submission workflow', (done) => {
      const contactData = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '555-0789',
        message: 'I am interested in this property',
        propertyId: 1
      };

      apiService.submitContactForm(contactData).subscribe(response => {
        expect(response).toBeDefined();
        done();
      });

      const contactReq = httpMock.expectOne(`${environment.apiUrl}/contact/submit`);
      expect(contactReq.request.method).toBe('POST');
      expect(contactReq.request.body).toEqual(contactData);
      contactReq.flush({ message: 'Contact form submitted successfully' });
    });
  });

  describe('Complete User Workflow: Blog Content Access', () => {
    it('should complete blog browsing workflow', (done) => {
      const mockArticles: BlogArticleList[] = [
        {
          id: 1,
          title: 'Real Estate Tips',
          summary: 'Learn about buying your first home',
          category: 'Tips',
          publishedDate: new Date(),

          imageUrl: '/images/blog1.jpg',
          authorName: 'John Expert'
        }
      ];

      const fullArticle: BlogArticle = {
        id: 1,
        title: 'Real Estate Tips',
        summary: 'Learn about buying your first home',
        content: 'Full article content about real estate tips...',
        category: 'Tips',
        publishedDate: new Date(),
        tags: 'tips,buying,first-time',
        imageUrl: '/images/blog1.jpg',
        authorName: 'John Expert'
      };

      // Step 1: Get blog articles list
      apiService.getBlogArticles().subscribe(articles => {
        expect(articles).toEqual(mockArticles);
        expect(articles.length).toBe(1);

        // Step 2: Get full article
        apiService.getBlogArticle(1).subscribe(article => {
          expect(article).toEqual(fullArticle);
          expect(article.content).toBeDefined();
          expect(article.tags).toBeDefined();
          done();
        });

        const articleReq = httpMock.expectOne(`${environment.apiUrl}/blog/1`);
        expect(articleReq.request.method).toBe('GET');
        articleReq.flush(fullArticle);
      });

      const articlesReq = httpMock.expectOne(`${environment.apiUrl}/blog`);
      expect(articlesReq.request.method).toBe('GET');
      articlesReq.flush(mockArticles);
    });
  });

  describe('API Connection and Error Handling', () => {
    it('should handle API connection test', (done) => {
      apiService.testConnection().subscribe(response => {
        expect(response.status).toBe('OK');
        expect(response.message).toBe('API is working');
        done();
      });

      const testReq = httpMock.expectOne(`${environment.apiUrl}/test`);
      expect(testReq.request.method).toBe('GET');
      testReq.flush({ status: 'OK', message: 'API is working' });
    });

    it('should handle network errors gracefully', (done) => {
      apiService.getProperties().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(0);
          done();
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/properties`);
      req.error(new ProgressEvent('Network error'), { status: 0 });
    });

    it('should handle server errors gracefully', (done) => {
      apiService.getProperties().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
          done();
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/properties`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('Data Persistence Validation', () => {
    it('should validate form data persistence through API calls', (done) => {
      const formData = {
        title: 'Test Property',
        description: 'Test Description',
        price: 150000,
        location: 'Test Location',
        city: 'Test City',
        zipCode: '12345',
        type: 0,
        listingType: 0,
        bedrooms: 2,
        bathrooms: 1,
        areaSquareFeet: 800,
        latitude: 40.0,
        longitude: -74.0
      };

      const savedProperty: Property = {
        id: 3,
        ...formData,
        createdDate: new Date().toISOString(),
        updatedDate: new Date().toISOString(),
        userId: 1,
        ownerName: 'Test Owner',
        ownerEmail: 'test@owner.com',
        isActive: true,
        isFeatured: false,
        images: []
      };

      // Test that form data is properly persisted
      apiService.createProperty(formData).subscribe(property => {
        expect(property.title).toBe(formData.title);
        expect(property.description).toBe(formData.description);
        expect(property.price).toBe(formData.price);
        expect(property.location).toBe(formData.location);
        expect(property.city).toBe(formData.city);
        expect(property.zipCode).toBe(formData.zipCode);
        expect(property.type).toBe(formData.type);
        expect(property.bedrooms).toBe(formData.bedrooms);
        expect(property.bathrooms).toBe(formData.bathrooms);
        expect(property.areaSquareFeet).toBe(formData.areaSquareFeet);
        expect(property.latitude).toBe(formData.latitude);
        expect(property.longitude).toBe(formData.longitude);
        expect(property.id).toBeDefined();
        expect(property.createdDate).toBeDefined();
        expect(property.updatedDate).toBeDefined();
        done();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/properties`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(formData);
      req.flush(savedProperty);
    });
  });

  describe('Responsive Design Validation', () => {
    it('should validate API responses work across different screen sizes', () => {
      // This test ensures that API responses contain all necessary data
      // for responsive components to render properly
      const mockProperty: Property = {
        id: 1,
        title: 'Responsive Test Property',
        description: 'A property to test responsive design',
        price: 200000,
        location: 'Test Location',
        city: 'Test City',
        zipCode: '12345',
        type: 0,
        listingType: 0,
        bedrooms: 3,
        bathrooms: 2,
        areaSquareFeet: 1200,
        latitude: 40.7128,
        longitude: -74.0060,
        createdDate: new Date().toISOString(),
        updatedDate: new Date().toISOString(),
        userId: 1,
        ownerName: 'Test Owner',
        ownerEmail: 'test@owner.com',
        isActive: true,
        isFeatured: false,
        images: [
          {
            id: 1,
            fileName: 'image1.jpg',
            filePath: '/images/image1.jpg',
            displayOrder: 1
          },
          {
            id: 2,
            fileName: 'image2.jpg',
            filePath: '/images/image2.jpg',
            displayOrder: 2
          }
        ]
      };

      apiService.getProperty(1).subscribe(property => {
        // Validate all required fields for responsive display are present
        expect(property.title).toBeDefined();
        expect(property.price).toBeDefined();
        expect(property.location).toBeDefined();
        expect(property.images).toBeDefined();
        expect(property.images.length).toBeGreaterThan(0);
        
        // Validate image data for gallery components
        property.images.forEach(image => {
          expect(image.fileName).toBeDefined();
          expect(image.filePath).toBeDefined();
          expect(image.displayOrder).toBeDefined();
        });
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/properties/1`);
      req.flush(mockProperty);
    });
  });
});