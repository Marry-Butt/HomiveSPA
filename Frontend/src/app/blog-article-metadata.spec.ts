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
 * Feature: real-estate-listing-website, Property 28: Articles include required metadata
 * Validates: Requirements 8.3
 */

describe('Blog Article Metadata Property Tests', () => {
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

  // Generator for blog article list items with metadata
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

  // Generator for full blog articles with metadata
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

  it('Property 28a: Blog list articles display publication dates and categories', () => {
    fc.assert(fc.property(
      fc.array(blogArticleListArb, { minLength: 1, maxLength: 5 }),
      (articles: BlogArticleList[]) => {
        // Setup mock responses
        mockApiService.getBlogArticles.and.returnValue(of(articles));
        mockApiService.getBlogCategories.and.returnValue(of(['Buying Tips', 'Selling Tips']));

        // Reset component state
        blogListComponent.articles = articles;
        blogListComponent.categories = ['Buying Tips', 'Selling Tips'];
        blogListComponent.loading = false;
        blogListComponent.error = null;

        // Trigger change detection
        blogListFixture.detectChanges();

        // Verify articles are displayed with metadata
        const articleElements = blogListFixture.nativeElement.querySelectorAll('.article-card');
        expect(articleElements.length).toBe(articles.length);

        // Verify each article displays required metadata
        articles.forEach((article, index) => {
          const articleElement = articleElements[index];
          
          // Check publication date is displayed
          const dateElement = articleElement.querySelector('.date');
          expect(dateElement).toBeTruthy();
          expect(dateElement?.textContent?.trim()).toBeTruthy();
          
          // Verify date format is readable
          const expectedDate = new Date(article.publishedDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          expect(dateElement?.textContent?.trim()).toBe(expectedDate);
          
          // Check category is displayed
          const categoryElement = articleElement.querySelector('.category');
          expect(categoryElement).toBeTruthy();
          expect(categoryElement?.textContent?.trim()).toBe(article.category);
          
          // Check author name is displayed
          const authorElement = articleElement.querySelector('.author');
          expect(authorElement).toBeTruthy();
          expect(authorElement?.textContent?.trim()).toContain(article.authorName);
        });

        return true;
      }
    ), { numRuns: 100 });
  });

  it('Property 28b: Blog detail articles display complete metadata information', () => {
    fc.assert(fc.property(
      blogArticleArb,
      (article: BlogArticle) => {
        // Setup component state directly
        blogDetailComponent.article = article;
        blogDetailComponent.loading = false;
        blogDetailComponent.error = null;

        // Trigger change detection
        blogDetailFixture.detectChanges();

        // Verify article metadata is displayed
        const articleElement = blogDetailFixture.nativeElement.querySelector('.article');
        expect(articleElement).toBeTruthy();

        // Check publication date is displayed in header
        const dateElement = articleElement.querySelector('.article-meta .date');
        expect(dateElement).toBeTruthy();
        expect(dateElement?.textContent?.trim()).toBeTruthy();
        
        // Verify date format is readable
        const expectedDate = new Date(article.publishedDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        expect(dateElement?.textContent?.trim()).toBe(expectedDate);

        // Check category is displayed in header
        const categoryElement = articleElement.querySelector('.article-meta .category');
        expect(categoryElement).toBeTruthy();
        expect(categoryElement?.textContent?.trim()).toBe(article.category);

        // Check author name is displayed
        const authorElement = articleElement.querySelector('.article-author span');
        expect(authorElement).toBeTruthy();
        expect(authorElement?.textContent?.trim()).toContain(article.authorName);

        // Check tags are displayed if present
        if (article.tags && article.tags.trim().length > 0) {
          const tagsSection = articleElement.querySelector('.article-tags');
          expect(tagsSection).toBeTruthy();
          
          const tagElements = tagsSection.querySelectorAll('.tag');
          const expectedTags = article.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
          expect(tagElements.length).toBe(expectedTags.length);
          
          expectedTags.forEach((expectedTag, index) => {
            expect(tagElements[index]?.textContent?.trim()).toBe(expectedTag);
          });
        }

        return true;
      }
    ), { numRuns: 100 });
  });

  it('Property 28c: Article metadata is consistently formatted across all articles', () => {
    fc.assert(fc.property(
      fc.array(blogArticleListArb, { minLength: 2, maxLength: 5 }),
      (articles: BlogArticleList[]) => {
        // Setup component state directly
        blogListComponent.articles = articles;
        blogListComponent.categories = ['Buying Tips', 'Selling Tips'];
        blogListComponent.loading = false;
        blogListComponent.error = null;

        // Trigger change detection
        blogListFixture.detectChanges();

        const articleElements = blogListFixture.nativeElement.querySelectorAll('.article-card');
        
        // Verify consistent metadata structure across all articles
        articles.forEach((article, index) => {
          const articleElement = articleElements[index];
          
          // Check that metadata section exists and has consistent structure
          const metaElement = articleElement.querySelector('.article-meta');
          expect(metaElement).toBeTruthy();
          
          // Check that category and date are both present
          const categoryElement = metaElement.querySelector('.category');
          const dateElement = metaElement.querySelector('.date');
          
          expect(categoryElement).toBeTruthy();
          expect(dateElement).toBeTruthy();
          
          // Verify category styling is consistent
          expect(categoryElement?.classList.contains('category')).toBe(true);
          
          // Verify date styling is consistent
          expect(dateElement?.classList.contains('date')).toBe(true);
          
          // Check that author information is present in footer
          const footerElement = articleElement.querySelector('.article-footer');
          expect(footerElement).toBeTruthy();
          
          const authorElement = footerElement.querySelector('.author');
          expect(authorElement).toBeTruthy();
          expect(authorElement?.textContent?.trim()).toContain(article.authorName);
        });

        return true;
      }
    ), { numRuns: 100 });
  });

  it('Property 28d: Date formatting is human-readable and consistent', () => {
    fc.assert(fc.property(
      blogArticleArb,
      (article: BlogArticle) => {
        // Test the date formatting function directly
        const formattedDate = blogDetailComponent.formatDate(article.publishedDate);
        
        // Verify the date format matches expected pattern
        const dateRegex = /^[A-Za-z]+ \d{1,2}, \d{4}$/;
        expect(formattedDate).toMatch(dateRegex);
        
        // Verify the formatted date can be parsed back to a valid date
        const parsedDate = new Date(formattedDate);
        expect(parsedDate).toBeInstanceOf(Date);
        expect(isNaN(parsedDate.getTime())).toBe(false);
        
        // Verify the formatted date represents the same day as the original
        const originalDate = new Date(article.publishedDate);
        expect(parsedDate.getFullYear()).toBe(originalDate.getFullYear());
        expect(parsedDate.getMonth()).toBe(originalDate.getMonth());
        expect(parsedDate.getDate()).toBe(originalDate.getDate());

        return true;
      }
    ), { numRuns: 100 });
  });
});