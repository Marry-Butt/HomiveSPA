import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import * as fc from 'fast-check';
import { BlogListComponent } from './features/blog/blog-list/blog-list.component';
import { BlogDetailComponent } from './features/blog/blog-detail/blog-detail.component';
import { ApiService } from './services/api.service';
import { BlogArticle, BlogArticleList } from './models/blog.interface';

/**
 * Feature: real-estate-listing-website, Property 27: Blog articles display with navigation
 * Validates: Requirements 8.2, 8.4
 */

describe('Blog Article Display Property Tests', () => {
  let blogListComponent: BlogListComponent;
  let blogDetailComponent: BlogDetailComponent;
  let blogListFixture: ComponentFixture<BlogListComponent>;
  let blogDetailFixture: ComponentFixture<BlogDetailComponent>;
  let mockApiService: jasmine.SpyObj<ApiService>;

  beforeEach(async () => {
    const apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getBlogArticles',
      'getBlogArticlesByCategory', 
      'getBlogArticle',
      'getBlogCategories'
    ]);

    await TestBed.configureTestingModule({
      imports: [
        BlogListComponent,
        BlogDetailComponent,
        RouterTestingModule,
        HttpClientTestingModule
      ],
      providers: [
        { provide: ApiService, useValue: apiServiceSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ id: 1, category: 'test-category' })
          }
        }
      ]
    }).compileComponents();

    mockApiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    
    blogListFixture = TestBed.createComponent(BlogListComponent);
    blogListComponent = blogListFixture.componentInstance;
    
    blogDetailFixture = TestBed.createComponent(BlogDetailComponent);
    blogDetailComponent = blogDetailFixture.componentInstance;
  });

  // Generator for blog article list items
  const blogArticleListArb = fc.record({
    id: fc.integer({ min: 1, max: 1000 }),
    title: fc.string({ minLength: 5, maxLength: 100 }),
    summary: fc.string({ minLength: 10, maxLength: 200 }),
    category: fc.oneof(
      fc.constant('Buying Tips'),
      fc.constant('Selling Tips'),
      fc.constant('Market Analysis'),
      fc.constant('Investment'),
      fc.constant('Home Improvement')
    ),
    imageUrl: fc.oneof(
      fc.constant(''),
      fc.webUrl()
    ),
    publishedDate: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
    authorName: fc.string({ minLength: 3, maxLength: 50 })
  });

  // Generator for full blog articles
  const blogArticleArb = fc.record({
    id: fc.integer({ min: 1, max: 1000 }),
    title: fc.string({ minLength: 5, maxLength: 100 }),
    summary: fc.string({ minLength: 10, maxLength: 200 }),
    content: fc.string({ minLength: 50, maxLength: 2000 }),
    category: fc.oneof(
      fc.constant('Buying Tips'),
      fc.constant('Selling Tips'),
      fc.constant('Market Analysis'),
      fc.constant('Investment'),
      fc.constant('Home Improvement')
    ),
    tags: fc.string({ minLength: 0, maxLength: 100 }),
    imageUrl: fc.oneof(
      fc.constant(''),
      fc.webUrl()
    ),
    publishedDate: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
    authorName: fc.string({ minLength: 3, maxLength: 50 })
  });

  it('Property 27a: Blog list displays articles with navigation back to home', () => {
    fc.assert(fc.property(
      fc.array(blogArticleListArb, { minLength: 1, maxLength: 5 }),
      (articles: BlogArticleList[]) => {
        // Setup mock responses
        mockApiService.getBlogArticles.and.returnValue(of(articles));
        mockApiService.getBlogArticlesByCategory.and.returnValue(of(articles));
        mockApiService.getBlogCategories.and.returnValue(of(['Buying Tips', 'Selling Tips']));

        // Reset component state
        blogListComponent.articles = [];
        blogListComponent.categories = [];
        blogListComponent.selectedCategory = '';
        blogListComponent.loading = false;
        blogListComponent.error = null;

        // Initialize component
        blogListComponent.ngOnInit();
        blogListFixture.detectChanges();

        // Wait for async operations
        blogListFixture.whenStable().then(() => {
          blogListFixture.detectChanges();

          // Verify articles are displayed
          const articleElements = blogListFixture.nativeElement.querySelectorAll('.article-card');
          expect(articleElements.length).toBe(articles.length);

          // Verify each article displays required information
          articles.forEach((article, index) => {
            const articleElement = articleElements[index];
            
            // Check title is displayed
            const titleElement = articleElement.querySelector('.article-title');
            expect(titleElement?.textContent?.trim()).toBe(article.title);
            
            // Check summary is displayed
            const summaryElement = articleElement.querySelector('.article-summary');
            expect(summaryElement?.textContent?.trim()).toBe(article.summary);
            
            // Check category is displayed
            const categoryElement = articleElement.querySelector('.category');
            expect(categoryElement?.textContent?.trim()).toBe(article.category);
            
            // Check author is displayed
            const authorElement = articleElement.querySelector('.author');
            expect(authorElement?.textContent?.trim()).toContain(article.authorName);
          });

          // Verify navigation back to home exists
          const homeNavButton = blogListFixture.nativeElement.querySelector('button[routerLink="/"]');
          expect(homeNavButton).toBeTruthy();
          expect(homeNavButton?.textContent?.trim()).toContain('Back to Home');

          return true;
        });
      }
    ), { numRuns: 100 });
  });

  it('Property 27b: Blog detail displays full article content with navigation', () => {
    fc.assert(fc.property(
      blogArticleArb,
      (article: BlogArticle) => {
        // Setup mock response
        mockApiService.getBlogArticle.and.returnValue(of(article));

        // Initialize component
        blogDetailComponent.ngOnInit();
        blogDetailFixture.detectChanges();

        // Verify article content is displayed
        const articleElement = blogDetailFixture.nativeElement.querySelector('.article');
        expect(articleElement).toBeTruthy();

        // Check title is displayed
        const titleElement = articleElement.querySelector('.article-title');
        expect(titleElement?.textContent?.trim()).toBe(article.title);

        // Check summary is displayed
        const summaryElement = articleElement.querySelector('.article-summary p');
        expect(summaryElement?.textContent?.trim()).toBe(article.summary);

        // Check content is displayed
        const contentElement = articleElement.querySelector('.article-content');
        expect(contentElement).toBeTruthy();
        expect(contentElement?.innerHTML).toContain(article.content.split('\n\n')[0]); // Check first paragraph

        // Check category is displayed
        const categoryElement = articleElement.querySelector('.category');
        expect(categoryElement?.textContent?.trim()).toBe(article.category);

        // Check author is displayed
        const authorElement = articleElement.querySelector('.article-author span');
        expect(authorElement?.textContent?.trim()).toContain(article.authorName);

        // Verify navigation back to blog exists
        const blogNavButton = articleElement.querySelector('button[routerLink="/blog"]');
        expect(blogNavButton).toBeTruthy();
        expect(blogNavButton?.textContent?.trim()).toContain('Back to Blog');

        // Verify category navigation exists
        const categoryNavButton = articleElement.querySelector(`button[routerLink="/blog/category/${article.category}"]`);
        expect(categoryNavButton).toBeTruthy();
        expect(categoryNavButton?.textContent?.trim()).toContain(`More in ${article.category}`);

        return true;
      }
    ), { numRuns: 100 });
  });

  it('Property 27c: Blog articles are clickable and navigate to detail view', () => {
    fc.assert(fc.property(
      fc.array(blogArticleListArb, { minLength: 1, maxLength: 5 }),
      (articles: BlogArticleList[]) => {
        // Setup mock response
        mockApiService.getBlogArticles.and.returnValue(of(articles));
        mockApiService.getBlogCategories.and.returnValue(of(['Buying Tips']));

        // Initialize component
        blogListComponent.ngOnInit();
        blogListFixture.detectChanges();

        // Verify each article card has navigation to detail view
        const articleElements = blogListFixture.nativeElement.querySelectorAll('.article-card');
        
        articles.forEach((article, index) => {
          const articleElement = articleElements[index];
          
          // Check that article card has routerLink to detail view
          const routerLink = articleElement.getAttribute('ng-reflect-router-link');
          expect(routerLink).toBe(`/blog,${article.id}`);
        });

        return true;
      }
    ), { numRuns: 100 });
  });
});