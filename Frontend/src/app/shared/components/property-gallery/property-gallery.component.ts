import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PropertyImage } from '../../../models/property.interface';
import { LazyLoadImageDirective } from '../../directives/lazy-load-image.directive';

@Component({
  selector: 'app-property-gallery',
  standalone: true,
  imports: [CommonModule, LazyLoadImageDirective],
  template: `
    <div class="gallery-container" 
         *ngIf="images && images.length > 0"
         (touchstart)="onTouchStart($event)"
         (touchmove)="onTouchMove($event)"
         (touchend)="onTouchEnd($event)"
         [class.mobile-mode]="isMobileDevice()">
      <!-- Main Image Display -->
      <div class="main-image-container">
        <img 
          [src]="getImageUrl(currentImage)" 
          [alt]="'Property image ' + (currentImageIndex + 1)"
          class="main-image"
          (error)="onImageError($event)"
          (click)="openFullscreen()"
        />
        
        <!-- Navigation Arrows -->
        <button 
          class="nav-arrow nav-arrow-left" 
          (click)="previousImage()"
          [disabled]="images.length <= 1"
          *ngIf="images.length > 1"
          aria-label="Previous image"
        >
          &#8249;
        </button>
        
        <button 
          class="nav-arrow nav-arrow-right" 
          (click)="nextImage()"
          [disabled]="images.length <= 1"
          *ngIf="images.length > 1"
          aria-label="Next image"
        >
          &#8250;
        </button>
        
        <!-- Image Counter -->
        <div class="image-counter" *ngIf="images.length > 1">
          {{ currentImageIndex + 1 }} / {{ images.length }}
        </div>
      </div>
      
      <!-- Mobile Swipe Indicator -->
      <div class="swipe-indicator" *ngIf="images.length > 1 && isMobileDevice()">
        <span class="swipe-text">Swipe to navigate</span>
        <div class="swipe-dots">
          <span *ngFor="let image of images; let i = index" 
                class="dot" 
                [class.active]="i === currentImageIndex">
          </span>
        </div>
      </div>
      
      <!-- Thumbnail Navigation -->
      <div class="thumbnails-container" *ngIf="images.length > 1">
        <div class="thumbnails-scroll">
          <button
            *ngFor="let image of images; let i = index"
            class="thumbnail"
            [class.active]="i === currentImageIndex"
            (click)="selectImage(i)"
            [attr.aria-label]="'View image ' + (i + 1)"
          >
            <img 
              [appLazyLoadImage]="getImageUrl(image)" 
              [alt]="'Thumbnail ' + (i + 1)"
              class="thumbnail-image"
              (error)="onImageError($event)"
            />
          </button>
        </div>
      </div>
      
      <!-- Fullscreen Modal -->
      <div class="fullscreen-modal" *ngIf="isFullscreen" (click)="closeFullscreen()">
        <div class="fullscreen-content" (click)="$event.stopPropagation()">
          <button class="close-button" (click)="closeFullscreen()" aria-label="Close fullscreen">
            &#10005;
          </button>
          <img 
            [src]="getImageUrl(currentImage)" 
            [alt]="'Property image ' + (currentImageIndex + 1)"
            class="fullscreen-image"
          />
          <button 
            class="fullscreen-nav fullscreen-nav-left" 
            (click)="previousImage()"
            *ngIf="images.length > 1"
            aria-label="Previous image"
          >
            &#8249;
          </button>
          <button 
            class="fullscreen-nav fullscreen-nav-right" 
            (click)="nextImage()"
            *ngIf="images.length > 1"
            aria-label="Next image"
          >
            &#8250;
          </button>
        </div>
      </div>
    </div>
    
    <!-- No Images Placeholder -->
    <div class="no-images-placeholder" *ngIf="!images || images.length === 0">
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

    .gallery-container.mobile-mode {
      touch-action: pan-y; /* Allow vertical scrolling but handle horizontal swipes */
      user-select: none; /* Prevent text selection during swipes */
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
      cursor: pointer;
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
      transform: translateY(-50%) scale(1.1);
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
      scrollbar-width: thin;
    }

    .thumbnails-scroll::-webkit-scrollbar {
      height: 4px;
    }

    .thumbnails-scroll::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 2px;
    }

    .thumbnails-scroll::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 2px;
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
      transform: scale(1.05);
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

    .fullscreen-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .fullscreen-content {
      position: relative;
      max-width: 90vw;
      max-height: 90vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .fullscreen-image {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .close-button {
      position: absolute;
      top: -40px;
      right: 0;
      background: none;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 8px;
      border-radius: 4px;
      transition: background 0.2s ease;
    }

    .close-button:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .fullscreen-nav {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border: none;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      font-size: 24px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .fullscreen-nav:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-50%) scale(1.1);
    }

    .fullscreen-nav-left {
      left: -60px;
    }

    .fullscreen-nav-right {
      right: -60px;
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

    .placeholder-content p {
      margin: 0;
      font-size: 16px;
    }

    .swipe-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: rgba(0, 0, 0, 0.05);
      border-radius: 8px;
      margin-top: 8px;
    }

    .swipe-text {
      color: #6c757d;
      font-size: 12px;
      font-weight: 500;
    }

    .swipe-dots {
      display: flex;
      gap: 6px;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #dee2e6;
      transition: background-color 0.2s ease;
    }

    .dot.active {
      background: #007bff;
    }

    @media (max-width: 768px) {
      .main-image-container {
        height: 250px;
      }

      .nav-arrow {
        width: 32px;
        height: 32px;
        font-size: 16px;
      }

      .nav-arrow-left {
        left: 8px;
      }

      .nav-arrow-right {
        right: 8px;
      }

      .image-counter {
        bottom: 8px;
        right: 8px;
        font-size: 11px;
      }

      .thumbnail {
        width: 60px;
        height: 45px;
      }

      .fullscreen-nav {
        width: 40px;
        height: 40px;
        font-size: 20px;
      }

      .fullscreen-nav-left {
        left: -50px;
      }

      .fullscreen-nav-right {
        right: -50px;
      }

      /* Hide navigation arrows on mobile when swipe is available */
      .mobile-mode .nav-arrow {
        opacity: 0.3;
        pointer-events: none;
      }

      /* Optimize thumbnails for mobile */
      .mobile-mode .thumbnails-container {
        padding: 8px 0;
      }

      .mobile-mode .thumbnails-scroll {
        gap: 6px;
        padding: 4px 0;
      }

      .mobile-mode .thumbnail {
        width: 50px;
        height: 38px;
        border-width: 1px;
      }

      /* Mobile-optimized swipe indicator */
      .swipe-indicator {
        padding: 8px;
        margin-top: 4px;
      }

      .swipe-text {
        font-size: 11px;
      }

      .dot {
        width: 6px;
        height: 6px;
      }
    }

    @media (max-width: 480px) {
      .fullscreen-nav-left {
        left: 10px;
      }

      .fullscreen-nav-right {
        right: 10px;
      }
    }
  `]
})
export class PropertyGalleryComponent implements OnInit {
  @Input() images: PropertyImage[] = [];
  @Input() enableFullscreen: boolean = true;

  currentImageIndex: number = 0;
  isFullscreen: boolean = false;
  
  // Touch/swipe properties
  private touchStartX: number = 0;
  private touchEndX: number = 0;
  private minSwipeDistance: number = 50; // Minimum distance for a swipe to register
  private isSwipeInProgress: boolean = false;

  ngOnInit(): void {
    // Sort images by display order
    if (this.images && this.images.length > 0) {
      this.images = this.images.sort((a, b) => a.displayOrder - b.displayOrder);
    }
  }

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

  openFullscreen(): void {
    if (this.enableFullscreen) {
      this.isFullscreen = true;
      document.body.style.overflow = 'hidden';
    }
  }

  closeFullscreen(): void {
    this.isFullscreen = false;
    document.body.style.overflow = '';
  }

  getImageUrl(image: PropertyImage | null): string {
    if (image && image.filePath) {
      return `https://localhost:7000${image.filePath}`;
    }
    return this.getPlaceholderImage();
  }

  private getPlaceholderImage(): string {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }

  onImageError(event: any): void {
    event.target.src = this.getPlaceholderImage();
  }

  // Mobile device detection
  isMobileDevice(): boolean {
    return window.innerWidth <= 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  // Touch event handlers for swipe navigation
  onTouchStart(event: TouchEvent): void {
    if (!this.isMobileDevice() || !this.images || this.images.length <= 1) {
      return;
    }
    
    this.touchStartX = event.touches[0].clientX;
    this.isSwipeInProgress = true;
  }

  onTouchMove(event: TouchEvent): void {
    if (!this.isMobileDevice() || !this.images || this.images.length <= 1 || !this.isSwipeInProgress) {
      return;
    }
    
    // Prevent default scrolling behavior during horizontal swipes
    const currentX = event.touches[0].clientX;
    const deltaX = Math.abs(currentX - this.touchStartX);
    const deltaY = Math.abs(event.touches[0].clientY - (event.touches[0] as any).startY || 0);
    
    // If horizontal movement is greater than vertical, prevent default
    if (deltaX > deltaY && deltaX > 10) {
      event.preventDefault();
    }
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.isMobileDevice() || !this.images || this.images.length <= 1 || !this.isSwipeInProgress) {
      return;
    }
    
    this.touchEndX = event.changedTouches[0].clientX;
    this.handleSwipe();
    this.isSwipeInProgress = false;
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
}