import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, Input, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import * as fc from 'fast-check';
import { PropertyImage } from './models/property.interface';

// Test component that simulates property gallery with navigation
@Component({
  selector: 'app-test-property-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gallery-container" *ngIf="images && images.length > 0">
      <!-- Main Image Display -->
      <div class="main-image-container">
        <img 
          [src]="getImageUrl(currentImage)" 
          [alt]="'Property image ' + (currentImageIndex + 1)"
          class="main-image"
          data-testid="main-image"
        />
        
        <!-- Navigation Arrows -->
        <button 
          class="nav-arrow nav-arrow-left" 
          (click)="previousImage()"
          [disabled]="images.length <= 1"
          *ngIf="images.length > 1"
          data-testid="prev-button"
        >
          &#8249;
        </button>
        
        <button 
          class="nav-arrow nav-arrow-right" 
          (click)="nextImage()"
          [disabled]="images.length <= 1"
          *ngIf="images.length > 1"
          data-testid="next-button"
        >
          &#8250;
        </button>
        
        <!-- Image Counter -->
        <div class="image-counter" *ngIf="images.length > 1" data-testid="image-counter">
          {{ currentImageIndex + 1 }} / {{ images.length }}
        </div>
      </div>
      
      <!-- Thumbnail Navigation -->
      <div class="thumbnails-container" *ngIf="images.length > 1" data-testid="thumbnails-container">
        <div class="thumbnails-scroll">
          <button
            *ngFor="let image of images; let i = index"
            class="thumbnail"
            [class.active]="i === currentImageIndex"
            (click)="selectImage(i)"
            [attr.data-testid]="'thumbnail-' + i"
          >
            <img 
              [src]="getImageUrl(image)" 
              [alt]="'Thumbnail ' + (i + 1)"
              class="thumbnail-image"
            />
          </button>
        </div>
      </div>
    </div>
    
    <!-- No Images Placeholder -->
    <div class="no-images-placeholder" *ngIf="!images || images.length === 0" data-testid="no-images">
      <div class="placeholder-content">
        <div class="placeholder-icon">📷</div>
        <p>No images available</p>
      </div>
    </div>
  `,
  styles: [`
    .gallery-container {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
    }

    .main-image-container {
      position: relative;
      width: 100%;
      height: 400px;
      background: #f5f5f5;
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 16px;
    }

    .main-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .nav-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(0, 0, 0, 0.5);
      color: white;
      border: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      font-size: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      z-index: 2;
    }

    .nav-arrow:hover:not(:disabled) {
      background: rgba(0, 0, 0, 0.7);
    }

    .nav-arrow:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .nav-arrow-left {
      left: 16px;
    }

    .nav-arrow-right {
      right: 16px;
    }

    .image-counter {
      position: absolute;
      bottom: 16px;
      right: 16px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .thumbnails-container {
      width: 100%;
      overflow: hidden;
    }

    .thumbnails-scroll {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 8px 0;
    }

    .thumbnail {
      flex-shrink: 0;
      width: 80px;
      height: 60px;
      border: 2px solid transparent;
      border-radius: 4px;
      overflow: hidden;
      cursor: pointer;
      background: none;
      padding: 0;
      transition: all 0.2s ease;
    }

    .thumbnail:hover {
      border-color: #007bff;
    }

    .thumbnail.active {
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
    }

    .thumbnail-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .no-images-placeholder {
      width: 100%;
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
      border: 2px dashed #dee2e6;
      border-radius: 8px;
    }

    .placeholder-content {
      text-align: center;
      color: #6c757d;
    }

    .placeholder-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }
  `]
})
class TestPropertyGalleryComponent {
  @Input() images: PropertyImage[] = [];

  currentImageIndex: number = 0;

  get currentImage(): PropertyImage | null {
    return this.images && this.images.length > 0 ? this.images[this.currentImageIndex] : null;
  }

  nextImage(): void {
    if (this.images && this.images.length > 1) {
      this.currentImageIndex = (this.currentImageIndex + 1) % this.images.length;
    }
  }

  previousImage(): void {
    if (this.images && this.images.length > 1) {
      this.currentImageIndex = this.currentImageIndex === 0 
        ? this.images.length - 1 
        : this.currentImageIndex - 1;
    }
  }

  selectImage(index: number): void {
    if (index >= 0 && index < this.images.length) {
      this.currentImageIndex = index;
    }
  }

  getImageUrl(image: PropertyImage | null): string {
    if (image && image.filePath) {
      return `https://localhost:7000${image.filePath}`;
    }
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }
}

describe('Gallery Navigation Property Tests', () => {
  let component: TestPropertyGalleryComponent;
  let fixture: ComponentFixture<TestPropertyGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TestPropertyGalleryComponent
      ]
    }).compileComponents();
  });

  function createFreshComponent(): { component: TestPropertyGalleryComponent, fixture: ComponentFixture<TestPropertyGalleryComponent> } {
    const fixture = TestBed.createComponent(TestPropertyGalleryComponent);
    const component = fixture.componentInstance;
    return { component, fixture };
  }

  // Generator for property images
  const imageGenerator = fc.record({
    id: fc.integer({ min: 1, max: 10000 }),
    fileName: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.includes('.')),
    filePath: fc.string({ minLength: 10, maxLength: 100 }).filter(s => s.startsWith('/')),
    displayOrder: fc.integer({ min: 0, max: 10 })
  });

  // Generator for multiple images (2 or more to test navigation)
  const multipleImagesGenerator = fc.array(imageGenerator, { minLength: 2, maxLength: 10 });

  // **Feature: real-estate-listing-website, Property 4: Multi-image properties provide gallery navigation**
  it('should provide navigation controls for properties with multiple images', () => {
    fc.assert(fc.property(
      multipleImagesGenerator,
      (images) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Sort images by display order to ensure consistent ordering
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        fixture.detectChanges();

        // Property: Gallery container should be present for multiple images
        const galleryContainer = fixture.debugElement.query(By.css('.gallery-container'));
        expect(galleryContainer).toBeTruthy();

        // Property: Main image should be displayed
        const mainImage = fixture.debugElement.query(By.css('[data-testid="main-image"]'));
        expect(mainImage).toBeTruthy();

        // Property: Navigation arrows should be present for multiple images
        const prevButton = fixture.debugElement.query(By.css('[data-testid="prev-button"]'));
        const nextButton = fixture.debugElement.query(By.css('[data-testid="next-button"]'));
        
        expect(prevButton).toBeTruthy();
        expect(nextButton).toBeTruthy();
        expect(prevButton.nativeElement.disabled).toBe(false);
        expect(nextButton.nativeElement.disabled).toBe(false);

        // Property: Image counter should show current position
        const imageCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(imageCounter).toBeTruthy();
        expect(imageCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);

        // Property: Thumbnail navigation should be present
        const thumbnailsContainer = fixture.debugElement.query(By.css('[data-testid="thumbnails-container"]'));
        expect(thumbnailsContainer).toBeTruthy();

        // Property: Each image should have a thumbnail
        const thumbnails = fixture.debugElement.queryAll(By.css('.thumbnail'));
        expect(thumbnails.length).toBe(sortedImages.length);

        // Property: First thumbnail should be active initially
        const firstThumbnail = fixture.debugElement.query(By.css('[data-testid="thumbnail-0"]'));
        expect(firstThumbnail).toBeTruthy();
        expect(firstThumbnail.nativeElement.classList.contains('active')).toBe(true);

        // Property: Navigation should work - test next button
        nextButton.nativeElement.click();
        fixture.detectChanges();

        // After clicking next, should show second image
        const updatedCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(updatedCounter.nativeElement.textContent.trim()).toBe(`2 / ${sortedImages.length}`);

        // Second thumbnail should now be active
        const secondThumbnail = fixture.debugElement.query(By.css('[data-testid="thumbnail-1"]'));
        expect(secondThumbnail.nativeElement.classList.contains('active')).toBe(true);

        // First thumbnail should no longer be active
        const updatedFirstThumbnail = fixture.debugElement.query(By.css('[data-testid="thumbnail-0"]'));
        expect(updatedFirstThumbnail.nativeElement.classList.contains('active')).toBe(false);

        // Property: Navigation should work - test previous button
        prevButton.nativeElement.click();
        fixture.detectChanges();

        // Should be back to first image
        const finalCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(finalCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);

        // Property: Thumbnail clicking should work
        if (sortedImages.length > 2) {
          const thirdThumbnail = fixture.debugElement.query(By.css('[data-testid="thumbnail-2"]'));
          thirdThumbnail.nativeElement.click();
          fixture.detectChanges();

          const thumbnailClickCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
          expect(thumbnailClickCounter.nativeElement.textContent.trim()).toBe(`3 / ${sortedImages.length}`);
          expect(thirdThumbnail.nativeElement.classList.contains('active')).toBe(true);
        }
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 4: Gallery navigation handles edge cases correctly**
  it('should handle gallery navigation edge cases correctly', () => {
    fc.assert(fc.property(
      multipleImagesGenerator,
      (images) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        fixture.detectChanges();

        const prevButton = fixture.debugElement.query(By.css('[data-testid="prev-button"]'));
        const nextButton = fixture.debugElement.query(By.css('[data-testid="next-button"]'));

        // Property: Navigation should wrap around - go to last image from first
        prevButton.nativeElement.click();
        fixture.detectChanges();

        const wrappedCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(wrappedCounter.nativeElement.textContent.trim()).toBe(`${sortedImages.length} / ${sortedImages.length}`);

        // Last thumbnail should be active
        const lastThumbnail = fixture.debugElement.query(By.css(`[data-testid="thumbnail-${sortedImages.length - 1}"]`));
        expect(lastThumbnail.nativeElement.classList.contains('active')).toBe(true);

        // Property: Navigation should wrap around - go to first image from last
        nextButton.nativeElement.click();
        fixture.detectChanges();

        const wrappedBackCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(wrappedBackCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);

        // First thumbnail should be active again
        const firstThumbnail = fixture.debugElement.query(By.css('[data-testid="thumbnail-0"]'));
        expect(firstThumbnail.nativeElement.classList.contains('active')).toBe(true);

        // Property: Clicking on already active thumbnail should not change anything
        firstThumbnail.nativeElement.click();
        fixture.detectChanges();

        const unchangedCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(unchangedCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);
        expect(firstThumbnail.nativeElement.classList.contains('active')).toBe(true);
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 4: Single image properties do not show navigation**
  it('should not show navigation controls for single image properties', () => {
    fc.assert(fc.property(
      imageGenerator,
      (singleImage) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        component.images = [singleImage];
        fixture.detectChanges();

        // Property: Gallery container should be present
        const galleryContainer = fixture.debugElement.query(By.css('.gallery-container'));
        expect(galleryContainer).toBeTruthy();

        // Property: Main image should be displayed
        const mainImage = fixture.debugElement.query(By.css('[data-testid="main-image"]'));
        expect(mainImage).toBeTruthy();

        // Property: Navigation arrows should NOT be present for single image
        const prevButton = fixture.debugElement.query(By.css('[data-testid="prev-button"]'));
        const nextButton = fixture.debugElement.query(By.css('[data-testid="next-button"]'));
        
        expect(prevButton).toBeFalsy();
        expect(nextButton).toBeFalsy();

        // Property: Image counter should NOT be present for single image
        const imageCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(imageCounter).toBeFalsy();

        // Property: Thumbnails container should NOT be present for single image
        const thumbnailsContainer = fixture.debugElement.query(By.css('[data-testid="thumbnails-container"]'));
        expect(thumbnailsContainer).toBeFalsy();
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 4: No images shows appropriate placeholder**
  it('should show appropriate placeholder when no images are available', () => {
    // Create fresh component for each test iteration
    const { component, fixture } = createFreshComponent();
    
    component.images = [];
    fixture.detectChanges();

    // Property: No images placeholder should be displayed
    const noImagesPlaceholder = fixture.debugElement.query(By.css('[data-testid="no-images"]'));
    expect(noImagesPlaceholder).toBeTruthy();

    // Property: Gallery container should NOT be present when no images
    const galleryContainer = fixture.debugElement.query(By.css('.gallery-container'));
    expect(galleryContainer).toBeFalsy();

    // Property: Placeholder should have meaningful content
    const placeholderIcon = fixture.debugElement.query(By.css('.placeholder-icon'));
    const placeholderText = fixture.debugElement.query(By.css('.placeholder-content p'));
    
    expect(placeholderIcon).toBeTruthy();
    expect(placeholderText).toBeTruthy();
    expect(placeholderText.nativeElement.textContent.trim()).toBe('No images available');
  });

  // **Feature: real-estate-listing-website, Property 4: Gallery navigation is accessible**
  it('should provide accessible navigation controls', () => {
    fc.assert(fc.property(
      multipleImagesGenerator,
      (images) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        fixture.detectChanges();

        // Property: Navigation buttons should be proper button elements
        const prevButton = fixture.debugElement.query(By.css('[data-testid="prev-button"]'));
        const nextButton = fixture.debugElement.query(By.css('[data-testid="next-button"]'));
        
        expect(prevButton.nativeElement.tagName.toLowerCase()).toBe('button');
        expect(nextButton.nativeElement.tagName.toLowerCase()).toBe('button');

        // Property: Thumbnails should be proper button elements
        const thumbnails = fixture.debugElement.queryAll(By.css('.thumbnail'));
        thumbnails.forEach(thumbnail => {
          expect(thumbnail.nativeElement.tagName.toLowerCase()).toBe('button');
        });

        // Property: Images should have proper alt text
        const mainImage = fixture.debugElement.query(By.css('[data-testid="main-image"]'));
        expect(mainImage.nativeElement.alt).toMatch(/Property image \d+/);

        const thumbnailImages = fixture.debugElement.queryAll(By.css('.thumbnail-image'));
        thumbnailImages.forEach((img, index) => {
          expect(img.nativeElement.alt).toBe(`Thumbnail ${index + 1}`);
        });

        // Property: Navigation should be keyboard accessible
        expect(prevButton.nativeElement.tabIndex).not.toBe(-1);
        expect(nextButton.nativeElement.tabIndex).not.toBe(-1);
        
        thumbnails.forEach(thumbnail => {
          expect(thumbnail.nativeElement.tabIndex).not.toBe(-1);
        });
      }
    ), { numRuns: 30 });
  });
});