import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { FormsModule } from '@angular/forms';

import { Property, PropertyType } from '../../../models/property.interface';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { PropertyGalleryComponent } from '../../../shared/components/property-gallery/property-gallery.component';
import { PropertyMapComponent } from '../../../shared/components/property-map/property-map.component';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    PropertyGalleryComponent,
    PropertyMapComponent
  ],
  template: `
    <div class="property-detail-container">
      <!-- Loading State -->
      <div class="loading-container" *ngIf="isLoading">
        <div class="loading-spinner"></div>
        <p>Loading property details...</p>
      </div>

      <!-- Error State -->
      <div class="error-container" *ngIf="error && !isLoading">
        <div class="error-icon">⚠️</div>
        <h3>Property Not Found</h3>
        <p>{{ error }}</p>
        <button class="back-button" (click)="goBack()">
          ← Back to Properties
        </button>
      </div>

      <!-- Property Details -->
      <div class="property-content" *ngIf="property && !isLoading && !error">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
          <a routerLink="/properties" class="breadcrumb-link">Properties</a>
          <span class="breadcrumb-separator">›</span>
          <span class="breadcrumb-current">{{ property.title }}</span>
        </nav>

        <!-- Header Section -->
        <div class="property-header">
          <div class="title-section">
            <h1 class="property-title">{{ property.title }}</h1>
            <div class="property-location">
              <span class="location-icon">📍</span>
              {{ property.location }}, {{ property.city }}
              <span *ngIf="property.zipCode">, {{ property.zipCode }}</span>
            </div>
            <div class="property-type-badge">{{ getPropertyTypeText() }}</div>
          </div>
          
          <div class="action-section">
            <div class="property-price">\${{ property.price | number:'1.2-2' }}</div>
            <div class="action-buttons">
              <button 
                class="favorite-button"
                (click)="toggleFavorite()"
                [class.favorited]="isFavorited"
                title="{{ isFavorited ? 'Remove from favorites' : 'Add to favorites' }}"
              >
                {{ isFavorited ? '❤️ Favorited' : '🤍 Add to Favorites' }}
              </button>
              <button class="calculator-button" (click)="openMortgageCalculator()" title="Calculate mortgage">
                🧮 Calculate Mortgage
              </button>
              <button class="share-button" (click)="shareProperty()" title="Share property">
                📤 Share
              </button>
            </div>
          </div>
        </div>

        <!-- Image Gallery -->
        <div class="gallery-section">
          <app-property-gallery 
            [images]="property.images"
            [enableFullscreen]="true"
          ></app-property-gallery>
        </div>

        <!-- Main Content -->
        <div class="main-content">
          <!-- Property Details -->
          <div class="details-section">
            <div class="details-grid">
              <div class="detail-item">
                <span class="detail-label">Bedrooms</span>
                <span class="detail-value">{{ property.bedrooms }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Bathrooms</span>
                <span class="detail-value">{{ property.bathrooms }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Area</span>
                <span class="detail-value">{{ property.areaSquareFeet | number:'1.0-0' }} sq ft</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Property Type</span>
                <span class="detail-value">{{ getPropertyTypeText() }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Listed Date</span>
                <span class="detail-value">{{ property.createdDate | date:'mediumDate' }}</span>
              </div>
              <div class="detail-item" *ngIf="property.updatedDate !== property.createdDate">
                <span class="detail-label">Updated</span>
                <span class="detail-value">{{ property.updatedDate | date:'mediumDate' }}</span>
              </div>
            </div>

            <!-- Description -->
            <div class="description-section">
              <h3>Description</h3>
              <p class="property-description">{{ property.description }}</p>
            </div>

            <!-- Map Section -->
            <div class="map-section" *ngIf="property.latitude && property.longitude">
              <app-property-map
                [latitude]="property.latitude"
                [longitude]="property.longitude"
                [title]="'Property Location'"
                [address]="property.location + ', ' + property.city"
                [markerTitle]="property.title"
                [zoom]="15"
                [showHeader]="true"
                [showCoordinates]="true">
              </app-property-map>
            </div>
          </div>

          <!-- Contact Section -->
          <div class="contact-section">
            <div class="contact-card">
              <h3>Contact Information</h3>
              
              <div class="owner-info">
                <div class="owner-name">{{ property.ownerName }}</div>
                <div class="owner-email">
                  <span class="contact-icon">✉️</span>
                  <a href="mailto:{{ property.ownerEmail }}">{{ property.ownerEmail }}</a>
                </div>
                <div class="owner-phone" *ngIf="property.ownerPhone">
                  <span class="contact-icon">📞</span>
                  <a href="tel:{{ property.ownerPhone }}">{{ property.ownerPhone }}</a>
                </div>
              </div>

              <!-- Contact Form -->
              <div class="contact-form">
                <h4>Send Inquiry</h4>
                <form (ngSubmit)="submitContactForm()" #contactForm="ngForm">
                  <div class="form-group">
                    <label for="inquiryName">Your Name *</label>
                    <input 
                      type="text" 
                      id="inquiryName"
                      name="name"
                      [(ngModel)]="contactFormData.name"
                      required
                      class="form-control"
                      placeholder="Enter your name"
                    />
                  </div>

                  <div class="form-group">
                    <label for="inquiryEmail">Your Email *</label>
                    <input 
                      type="email" 
                      id="inquiryEmail"
                      name="email"
                      [(ngModel)]="contactFormData.email"
                      required
                      class="form-control"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div class="form-group">
                    <label for="inquiryPhone">Your Phone</label>
                    <input 
                      type="tel" 
                      id="inquiryPhone"
                      name="phone"
                      [(ngModel)]="contactFormData.phone"
                      class="form-control"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div class="form-group">
                    <label for="inquiryMessage">Message *</label>
                    <textarea 
                      id="inquiryMessage"
                      name="message"
                      [(ngModel)]="contactFormData.message"
                      required
                      class="form-control"
                      rows="4"
                      placeholder="I'm interested in this property..."
                    ></textarea>
                  </div>

                  <button 
                    type="submit" 
                    class="submit-button"
                    [disabled]="!contactForm.valid || isSubmittingContact"
                  >
                    {{ isSubmittingContact ? 'Sending...' : 'Send Inquiry' }}
                  </button>
                </form>

                <!-- Contact Form Messages -->
                <div class="form-message success" *ngIf="contactSuccess">
                  ✅ Your inquiry has been sent successfully!
                </div>
                <div class="form-message error" *ngIf="contactError">
                  ❌ {{ contactError }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Related Properties -->
        <div class="related-section" *ngIf="relatedProperties.length > 0">
          <h3>Similar Properties</h3>
          <div class="related-grid">
            <div 
              *ngFor="let relatedProperty of relatedProperties"
              class="related-property"
              (click)="viewProperty(relatedProperty.id)"
            >
              <div class="related-image">
                <img 
                  [src]="getPropertyImage(relatedProperty)" 
                  [alt]="relatedProperty.title"
                  (error)="onImageError($event)"
                />
              </div>
              <div class="related-info">
                <h4>{{ relatedProperty.title }}</h4>
                <p>{{ relatedProperty.location }}</p>
                <div class="related-price">\${{ relatedProperty.price | number:'1.2-2' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .property-detail-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .loading-container,
    .error-container {
      text-align: center;
      padding: 60px 20px;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #007bff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 16px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .back-button {
      background: #007bff;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 10px 20px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s ease;
    }

    .back-button:hover {
      background: #0056b3;
    }

    .breadcrumb {
      margin-bottom: 24px;
      font-size: 14px;
    }

    .breadcrumb-link {
      color: #007bff;
      text-decoration: none;
    }

    .breadcrumb-link:hover {
      text-decoration: underline;
    }

    .breadcrumb-separator {
      margin: 0 8px;
      color: #666;
    }

    .breadcrumb-current {
      color: #666;
    }

    .property-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      gap: 24px;
    }

    .title-section {
      flex: 1;
    }

    .property-title {
      margin: 0 0 8px 0;
      font-size: 32px;
      font-weight: 700;
      color: #333;
      line-height: 1.2;
    }

    .property-location {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 12px;
      color: #666;
      font-size: 16px;
    }

    .location-icon {
      font-size: 14px;
    }

    .property-type-badge {
      display: inline-block;
      background: #e9ecef;
      color: #495057;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .action-section {
      text-align: right;
    }

    .property-price {
      font-size: 36px;
      font-weight: 700;
      color: #2c5aa0;
      margin-bottom: 16px;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .favorite-button,
    .calculator-button,
    .share-button {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 10px 16px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .favorite-button:hover,
    .calculator-button:hover,
    .share-button:hover {
      background: #e9ecef;
    }

    .calculator-button {
      background: #28a745;
      border-color: #28a745;
      color: white;
    }

    .calculator-button:hover {
      background: #218838;
      border-color: #1e7e34;
    }

    .favorite-button.favorited {
      background: #dc3545;
      border-color: #dc3545;
      color: white;
    }

    .gallery-section {
      margin-bottom: 40px;
    }

    .main-content {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 40px;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
      padding: 24px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .detail-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: 500;
    }

    .detail-value {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .description-section {
      margin-bottom: 32px;
    }

    .description-section h3 {
      margin: 0 0 16px 0;
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }

    .property-description {
      line-height: 1.6;
      color: #555;
      margin: 0;
    }

    .map-section {
      margin-bottom: 32px;
    }

    .contact-section {
      position: sticky;
      top: 20px;
    }

    .contact-card {
      background: white;
      border: 1px solid #dee2e6;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .contact-card h3 {
      margin: 0 0 20px 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .owner-info {
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }

    .owner-name {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }

    .owner-email,
    .owner-phone {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
      font-size: 14px;
    }

    .owner-email a,
    .owner-phone a {
      color: #007bff;
      text-decoration: none;
    }

    .owner-email a:hover,
    .owner-phone a:hover {
      text-decoration: underline;
    }

    .contact-icon {
      font-size: 12px;
    }

    .contact-form h4 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-group label {
      display: block;
      margin-bottom: 4px;
      font-size: 14px;
      font-weight: 500;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #dee2e6;
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.2s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
    }

    textarea.form-control {
      resize: vertical;
      min-height: 80px;
    }

    .submit-button {
      width: 100%;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 12px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .submit-button:hover:not(:disabled) {
      background: #0056b3;
    }

    .submit-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }

    .form-message {
      margin-top: 12px;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
    }

    .form-message.success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .form-message.error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .related-section {
      margin-top: 48px;
      padding-top: 32px;
      border-top: 1px solid #dee2e6;
    }

    .related-section h3 {
      margin: 0 0 24px 0;
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .related-property {
      border: 1px solid #dee2e6;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .related-property:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .related-image {
      height: 150px;
      overflow: hidden;
    }

    .related-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .related-info {
      padding: 16px;
    }

    .related-info h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .related-info p {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 14px;
    }

    .related-price {
      font-size: 16px;
      font-weight: 700;
      color: #2c5aa0;
    }

    @media (max-width: 768px) {
      .property-detail-container {
        padding: 16px;
      }

      .property-header {
        flex-direction: column;
        gap: 16px;
      }

      .action-section {
        text-align: left;
      }

      .property-title {
        font-size: 24px;
      }

      .property-price {
        font-size: 28px;
      }

      .action-buttons {
        justify-content: flex-start;
      }

      .main-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .contact-section {
        position: static;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }

      .related-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PropertyDetailComponent implements OnInit, OnDestroy {
  property: Property | null = null;
  relatedProperties: Property[] = [];
  
  // State
  isLoading: boolean = false;
  error: string | null = null;
  isFavorited: boolean = false;
  
  // Contact form
  contactFormData = {
    name: '',
    email: '',
    phone: '',
    message: 'I\'m interested in this property. Please contact me with more information.'
  };
  isSubmittingContact: boolean = false;
  contactSuccess: boolean = false;
  contactError: string | null = null;
  
  private destroy$ = new Subject<void>();
  private propertyId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.propertyId = +params['id'];
        if (this.propertyId) {
          this.loadProperty();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProperty(): void {
    this.isLoading = true;
    this.error = null;
    
    this.apiService.getProperty(this.propertyId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (property) => {
          this.property = property;
          this.checkIfFavorited();
          this.loadRelatedProperties();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading property:', error);
          this.error = 'Property not found or failed to load.';
          this.isLoading = false;
        }
      });
  }

  loadRelatedProperties(): void {
    if (!this.property) return;
    
    // Load properties of the same type in the same city
    this.apiService.getProperties()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (properties) => {
          this.relatedProperties = properties
            .filter(p => 
              p.id !== this.property!.id && 
              (p.type === this.property!.type || p.city === this.property!.city)
            )
            .slice(0, 3); // Show max 3 related properties
        },
        error: (error) => {
          console.error('Error loading related properties:', error);
        }
      });
  }

  checkIfFavorited(): void {
    // TODO: Check if property is in user's favorites
    this.isFavorited = false;
  }

  toggleFavorite(): void {
    if (!this.authService.isAuthenticated) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.isFavorited = !this.isFavorited;
    // TODO: Call API to update user favorites
    console.log('Favorite toggled:', this.isFavorited);
  }

  openMortgageCalculator(): void {
    if (this.property) {
      this.router.navigate(['/mortgage-calculator'], {
        queryParams: { price: this.property.price }
      });
    }
  }

  shareProperty(): void {
    if (navigator.share && this.property) {
      navigator.share({
        title: this.property.title,
        text: `Check out this property: ${this.property.title}`,
        url: window.location.href
      }).catch(console.error);
    } else {
      // Fallback: copy URL to clipboard
      navigator.clipboard.writeText(window.location.href)
        .then(() => {
          alert('Property link copied to clipboard!');
        })
        .catch(() => {
          alert('Unable to share. Please copy the URL manually.');
        });
    }
  }

  submitContactForm(): void {
    if (!this.property) return;
    
    this.isSubmittingContact = true;
    this.contactSuccess = false;
    this.contactError = null;

    const contactData = {
      ...this.contactFormData,
      propertyId: this.property.id
    };

    // TODO: Call contact API
    // For now, simulate API call
    setTimeout(() => {
      this.isSubmittingContact = false;
      this.contactSuccess = true;
      
      // Reset form
      this.contactFormData = {
        name: '',
        email: '',
        phone: '',
        message: 'I\'m interested in this property. Please contact me with more information.'
      };
    }, 1000);
  }

  getPropertyTypeText(): string {
    if (!this.property) return '';
    
    switch (this.property.type) {
      case PropertyType.House:
        return 'House';
      case PropertyType.Apartment:
        return 'Apartment';
      case PropertyType.Plot:
        return 'Plot';
      default:
        return 'Property';
    }
  }

  getPropertyImage(property: Property): string {
    if (property.images && property.images.length > 0) {
      const firstImage = property.images.sort((a, b) => a.displayOrder - b.displayOrder)[0];
      return `https://localhost:7000${firstImage.filePath}`;
    }
    return this.getPlaceholderImage();
  }

  private getPlaceholderImage(): string {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }

  onImageError(event: any): void {
    event.target.src = this.getPlaceholderImage();
  }

  viewProperty(propertyId: number): void {
    this.router.navigate(['/properties', propertyId]);
  }

  goBack(): void {
    this.router.navigate(['/properties']);
  }
}