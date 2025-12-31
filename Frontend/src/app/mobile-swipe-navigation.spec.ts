import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, Input, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import * as fc from 'fast-check';
import { PropertyImage } from './models/property.interface';

// Test component that simulates property gallery with mobile swipe navigation
@Component({
  selector: 'app-test-mobile-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gallery-container" 
         *ngIf="images && images.length > 0"
         (touchstart)="onTouchStart($event)"
         (touchmove)="onTouchMove($event)"
         (touchend)="onTouchEnd($event)"
         data-testid="gallery-container">
      <!-- Main Image Display -->
      <div class="main-image-container">
        <img 
          [src]="getImageUrl(currentImage)" 
          [alt]="'Property image ' + (currentImageIndex + 1)"
          class="main-image"
          data-testid="main-image"
        />
        
        <!-- Image Counter -->
        <div class="image-counter" *ngIf="images.length > 1" data-testid="image-counter">
          {{ currentImageIndex + 1 }} / {{ images.length }}
        </div>
      </div>
      
      <!-- Swipe Indicator (mobile only) -->
      <div class="swipe-indicator" *ngIf="images.length > 1 && isMobile" data-testid="swipe-indicator">
        Swipe to navigate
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
      touch-action: pan-y; /* Allow vertical scrolling but handle horizontal swipes */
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

    .swipe-indicator {
      text-align: center;
      color: #6c757d;
      font-size: 12px;
      padding: 8px;
      background: rgba(0, 0, 0, 0.05);
      border-radius: 4px;
      margin-top: 8px;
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

    @media (max-width: 768px) {
      .main-image-container {
        height: 250px;
      }

      .image-counter {
        bottom: 8px;
        right: 8px;
        font-size: 11px;
      }
    }
  `]
})
class TestMobileGalleryComponent {
  @Input() images: PropertyImage[] = [];
  @Input() isMobile: boolean = false;

  currentImageIndex: number = 0;
  private touchStartX: number = 0;
  private touchEndX: number = 0;
  private minSwipeDistance: number = 50; // Minimum distance for a swipe to register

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

  onTouchStart(event: TouchEvent): void {
    if (!this.isMobile || !this.images || this.images.length <= 1) {
      return;
    }
    this.touchStartX = event.touches[0].clientX;
  }

  onTouchMove(event: TouchEvent): void {
    if (!this.isMobile || !this.images || this.images.length <= 1) {
      return;
    }
    // Prevent default to avoid scrolling while swiping
    event.preventDefault();
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.isMobile || !this.images || this.images.length <= 1) {
      return;
    }
    
    this.touchEndX = event.changedTouches[0].clientX;
    this.handleSwipe();
  }

  private handleSwipe(): void {
    const swipeDistance = this.touchStartX - this.touchEndX;
    
    if (Math.abs(swipeDistance) < this.minSwipeDistance) {
      return; // Not a significant swipe
    }

    if (swipeDistance > 0) {
      // Swiped left - go to next image
      this.nextImage();
    } else {
      // Swiped right - go to previous image
      this.previousImage();
    }
  }

  getImageUrl(image: PropertyImage | null): string {
    if (image && image.filePath) {
      return `https://localhost:7000${image.filePath}`;
    }
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }
}

describe('Mobile Swipe Navigation Property Tests', () => {
  let component: TestMobileGalleryComponent;
  let fixture: ComponentFixture<TestMobileGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TestMobileGalleryComponent
      ]
    }).compileComponents();
  });

  function createFreshComponent(): { component: TestMobileGalleryComponent, fixture: ComponentFixture<TestMobileGalleryComponent> } {
    const fixture = TestBed.createComponent(TestMobileGalleryComponent);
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

  // Helper function to simulate touch events
  function simulateSwipe(element: HTMLElement, startX: number, endX: number): void {
    // Create touch start event
    const touchStartEvent = new TouchEvent('touchstart', {
      touches: [new Touch({
        identifier: 0,
        target: element,
        clientX: startX,
        clientY: 100,
        radiusX: 1,
        radiusY: 1,
        rotationAngle: 0,
        force: 1
      })]
    });

    // Create touch end event
    const touchEndEvent = new TouchEvent('touchend', {
      changedTouches: [new Touch({
        identifier: 0,
        target: element,
        clientX: endX,
        clientY: 100,
        radiusX: 1,
        radiusY: 1,
        rotationAngle: 0,
        force: 1
      })]
    });

    element.dispatchEvent(touchStartEvent);
    element.dispatchEvent(touchEndEvent);
  }

  // **Feature: real-estate-listing-website, Property 14: Mobile gallery supports swipe navigation**
  it('should support swipe navigation on mobile devices for multiple images', () => {
    fc.assert(fc.property(
      multipleImagesGenerator,
      (images) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Sort images by display order to ensure consistent ordering
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        component.isMobile = true; // Enable mobile mode
        fixture.detectChanges();

        // Property: Gallery container should be present for multiple images
        const galleryContainer = fixture.debugElement.query(By.css('[data-testid="gallery-container"]'));
        expect(galleryContainer).toBeTruthy();

        // Property: Main image should be displayed
        const mainImage = fixture.debugElement.query(By.css('[data-testid="main-image"]'));
        expect(mainImage).toBeTruthy();

        // Property: Image counter should show initial position
        const imageCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(imageCounter).toBeTruthy();
        expect(imageCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);

        // Property: Swipe indicator should be present on mobile
        const swipeIndicator = fixture.debugElement.query(By.css('[data-testid="swipe-indicator"]'));
        expect(swipeIndicator).toBeTruthy();
        expect(swipeIndicator.nativeElement.textContent.trim()).toBe('Swipe to navigate');

        // Property: Left swipe should navigate to next image
        const galleryElement = galleryContainer.nativeElement;
        simulateSwipe(galleryElement, 200, 100); // Swipe left (start at 200, end at 100)
        fixture.detectChanges();

        // Should now show second image
        const updatedCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(updatedCounter.nativeElement.textContent.trim()).toBe(`2 / ${sortedImages.length}`);

        // Property: Right swipe should navigate to previous image
        simulateSwipe(galleryElement, 100, 200); // Swipe right (start at 100, end at 200)
        fixture.detectChanges();

        // Should be back to first image
        const finalCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(finalCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);

        // Property: Small swipes should not trigger navigation
        const initialIndex = component.currentImageIndex;
        simulateSwipe(galleryElement, 150, 140); // Small swipe (only 10px)
        fixture.detectChanges();

        // Should remain on same image
        expect(component.currentImageIndex).toBe(initialIndex);

        // Property: Swipe navigation should wrap around
        // Go to last image by swiping right from first image
        simulateSwipe(galleryElement, 100, 200); // Swipe right
        fixture.detectChanges();

        const wrappedCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(wrappedCounter.nativeElement.textContent.trim()).toBe(`${sortedImages.length} / ${sortedImages.length}`);

        // Go to first image by swiping left from last image
        simulateSwipe(galleryElement, 200, 100); // Swipe left
        fixture.detectChanges();

        const wrappedBackCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(wrappedBackCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 14: Swipe navigation is disabled for single images**
  it('should not respond to swipe gestures for single image properties', () => {
    fc.assert(fc.property(
      imageGenerator,
      (singleImage) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        component.images = [singleImage];
        component.isMobile = true; // Enable mobile mode
        fixture.detectChanges();

        // Property: Gallery container should be present
        const galleryContainer = fixture.debugElement.query(By.css('[data-testid="gallery-container"]'));
        expect(galleryContainer).toBeTruthy();

        // Property: Main image should be displayed
        const mainImage = fixture.debugElement.query(By.css('[data-testid="main-image"]'));
        expect(mainImage).toBeTruthy();

        // Property: Image counter should NOT be present for single image
        const imageCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(imageCounter).toBeFalsy();

        // Property: Swipe indicator should NOT be present for single image
        const swipeIndicator = fixture.debugElement.query(By.css('[data-testid="swipe-indicator"]'));
        expect(swipeIndicator).toBeFalsy();

        // Property: Swipe gestures should not change anything
        const initialIndex = component.currentImageIndex;
        const galleryElement = galleryContainer.nativeElement;
        
        simulateSwipe(galleryElement, 200, 100); // Swipe left
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);

        simulateSwipe(galleryElement, 100, 200); // Swipe right
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 14: Swipe navigation is disabled on desktop**
  it('should not respond to swipe gestures when not in mobile mode', () => {
    fc.assert(fc.property(
      multipleImagesGenerator,
      (images) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        component.isMobile = false; // Disable mobile mode (desktop)
        fixture.detectChanges();

        // Property: Gallery container should be present
        const galleryContainer = fixture.debugElement.query(By.css('[data-testid="gallery-container"]'));
        expect(galleryContainer).toBeTruthy();

        // Property: Swipe indicator should NOT be present on desktop
        const swipeIndicator = fixture.debugElement.query(By.css('[data-testid="swipe-indicator"]'));
        expect(swipeIndicator).toBeFalsy();

        // Property: Swipe gestures should not change image on desktop
        const initialIndex = component.currentImageIndex;
        const galleryElement = galleryContainer.nativeElement;
        
        simulateSwipe(galleryElement, 200, 100); // Swipe left
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);

        simulateSwipe(galleryElement, 100, 200); // Swipe right
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);

        // Image counter should still show first image
        const imageCounter = fixture.debugElement.query(By.css('[data-testid="image-counter"]'));
        expect(imageCounter.nativeElement.textContent.trim()).toBe(`1 / ${sortedImages.length}`);
      }
    ), { numRuns: 30 });
  });

  // **Feature: real-estate-listing-website, Property 14: Swipe navigation handles edge cases**
  it('should handle swipe navigation edge cases correctly', () => {
    fc.assert(fc.property(
      fc.tuple(
        multipleImagesGenerator,
        fc.integer({ min: 10, max: 49 }), // Small swipe distance
        fc.integer({ min: 51, max: 200 }) // Large swipe distance
      ),
      ([images, smallDistance, largeDistance]) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        const sortedImages = images.sort((a, b) => a.displayOrder - b.displayOrder);
        component.images = sortedImages;
        component.isMobile = true;
        fixture.detectChanges();

        const galleryElement = fixture.debugElement.query(By.css('[data-testid="gallery-container"]')).nativeElement;
        const initialIndex = component.currentImageIndex;

        // Property: Small swipes below threshold should not trigger navigation
        simulateSwipe(galleryElement, 150, 150 - smallDistance);
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);

        simulateSwipe(galleryElement, 150, 150 + smallDistance);
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe(initialIndex);

        // Property: Large swipes should trigger navigation
        simulateSwipe(galleryElement, 150, 150 - largeDistance); // Left swipe
        fixture.detectChanges();
        expect(component.currentImageIndex).toBe((initialIndex + 1) % sortedImages.length);

        // Reset to initial position
        component.currentImageIndex = initialIndex;
        fixture.detectChanges();

        simulateSwipe(galleryElement, 150, 150 + largeDistance); // Right swipe
        fixture.detectChanges();
        const expectedIndex = initialIndex === 0 ? sortedImages.length - 1 : initialIndex - 1;
        expect(component.currentImageIndex).toBe(expectedIndex);
      }
    ), { numRuns: 30 });
  });
});