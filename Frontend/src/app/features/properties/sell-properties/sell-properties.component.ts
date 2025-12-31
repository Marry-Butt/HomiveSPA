import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Property, PropertySearchFilter, ListingType, PropertyType } from '../../../models/property.interface';
import { PropertyCardComponent } from '../../../shared/components/property-card/property-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-sell-properties',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule, 
    PropertyCardComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="sell-properties-container">
      <!-- Hero Section -->
      <div class="hero-section">
        <div class="hero-content">
          <h1>Sell Your Property</h1>
          <p>List your property with us and reach thousands of potential buyers</p>
          <div class="hero-actions">
            <a routerLink="/properties/add" class="btn btn-primary cta-btn">
              📝 List Your Property
            </a>
            <a routerLink="/dashboard/property-management" class="btn btn-secondary">
              📊 Manage Listings
            </a>
          </div>
        </div>
      </div>

      <!-- Benefits Section -->
      <div class="benefits-section">
        <div class="container">
          <h2>Why Sell With Us?</h2>
          <div class="benefits-grid">
            <div class="benefit-card">
              <div class="benefit-icon">🎯</div>
              <h3>Maximum Exposure</h3>
              <p>Your property will be seen by thousands of active buyers searching for their dream home.</p>
            </div>
            <div class="benefit-card">
              <div class="benefit-icon">💰</div>
              <h3>Best Price</h3>
              <p>Our market analysis tools help you price your property competitively for quick sales.</p>
            </div>
            <div class="benefit-card">
              <div class="benefit-icon">⚡</div>
              <h3>Quick Process</h3>
              <p>List your property in minutes with our easy-to-use form and start receiving inquiries.</p>
            </div>
            <div class="benefit-card">
              <div class="benefit-icon">🛡️</div>
              <h3>Secure Transactions</h3>
              <p>All transactions are secure and verified to protect both buyers and sellers.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- How It Works Section -->
      <div class="how-it-works-section">
        <div class="container">
          <h2>How It Works</h2>
          <div class="steps-grid">
            <div class="step-card">
              <div class="step-number">1</div>
              <h3>Create Your Listing</h3>
              <p>Fill out our simple form with your property details, photos, and pricing information.</p>
            </div>
            <div class="step-card">
              <div class="step-number">2</div>
              <h3>Get Verified</h3>
              <p>Our team reviews your listing to ensure accuracy and quality for potential buyers.</p>
            </div>
            <div class="step-card">
              <div class="step-number">3</div>
              <h3>Receive Inquiries</h3>
              <p>Interested buyers will contact you directly through our secure messaging system.</p>
            </div>
            <div class="step-card">
              <div class="step-number">4</div>
              <h3>Close the Deal</h3>
              <p>Work with buyers to negotiate terms and complete the sale with our support.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Sales Section -->
      <div class="recent-sales-section">
        <div class="container">
          <div class="section-header">
            <h2>Recently Sold Properties</h2>
            <p>See what properties have been successfully sold through our platform</p>
          </div>

          <!-- Loading State -->
          <div *ngIf="isLoading" class="loading-container">
            <app-loading-spinner></app-loading-spinner>
            <p>Loading recent sales...</p>
          </div>

          <!-- Error State -->
          <div *ngIf="error && !isLoading" class="error-container">
            <div class="error-message">
              <h3>Unable to load recent sales</h3>
              <p>{{ error }}</p>
              <button class="btn btn-primary" (click)="loadRecentSales()">
                Try Again
              </button>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading && !error && recentSales.length === 0" class="empty-container">
            <div class="empty-message">
              <div class="empty-icon">🏠</div>
              <h3>No recent sales to display</h3>
              <p>Be the first to sell your property with us!</p>
            </div>
          </div>

          <!-- Sales Grid -->
          <div *ngIf="!isLoading && !error && recentSales.length > 0" class="sales-grid">
            <div *ngFor="let sale of recentSales; trackBy: trackBySaleId" class="sale-card">
              <div class="sale-image">
                <img 
                  [src]="getSaleImage(sale)" 
                  [alt]="sale.title"
                  loading="lazy"
                />
                <div class="sold-badge">SOLD</div>
              </div>
              <div class="sale-content">
                <h3>{{ sale.title }}</h3>
                <p class="sale-location">📍 {{ sale.location }}, {{ sale.city }}</p>
                <div class="sale-details">
                  <span class="sale-price">\${{ sale.price | number }}</span>
                  <span class="sale-type">{{ getPropertyTypeName(sale.type) }}</span>
                </div>
                <div class="sale-specs">
                  <span>🛏️ {{ sale.bedrooms }} beds</span>
                  <span>🚿 {{ sale.bathrooms }} baths</span>
                  <span>📐 {{ sale.areaSquareFeet }} sq ft</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CTA Section -->
      <div class="cta-section">
        <div class="container">
          <div class="cta-content">
            <h2>Ready to Sell Your Property?</h2>
            <p>Join thousands of successful sellers who have found buyers through our platform</p>
            <div class="cta-actions">
              <a routerLink="/properties/add" class="btn btn-primary large-btn">
                🚀 Start Selling Now
              </a>
              <a routerLink="/contact" class="btn btn-secondary large-btn">
                💬 Get Expert Help
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sell-properties-container {
      min-height: 100vh;
    }

    .hero-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 100px 20px;
      text-align: center;
    }

    .hero-content h1 {
      font-size: 3.5rem;
      font-weight: 700;
      margin-bottom: 20px;
    }

    .hero-content p {
      font-size: 1.3rem;
      opacity: 0.9;
      max-width: 600px;
      margin: 0 auto 40px;
    }

    .hero-actions {
      display: flex;
      gap: 20px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .cta-btn {
      font-size: 1.2rem;
      padding: 16px 32px;
    }

    .benefits-section,
    .how-it-works-section,
    .recent-sales-section {
      padding: 80px 20px;
    }

    .benefits-section {
      background: white;
    }

    .how-it-works-section {
      background: #f8f9fa;
    }

    .recent-sales-section {
      background: white;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .benefits-section h2,
    .how-it-works-section h2,
    .recent-sales-section h2 {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 50px;
    }

    .benefits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 30px;
    }

    .benefit-card {
      text-align: center;
      padding: 30px 20px;
      border-radius: 12px;
      background: white;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .benefit-card:hover {
      transform: translateY(-5px);
    }

    .benefit-icon {
      font-size: 3rem;
      margin-bottom: 20px;
    }

    .benefit-card h3 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 16px;
    }

    .benefit-card p {
      color: #666;
      line-height: 1.6;
    }

    .steps-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 30px;
    }

    .step-card {
      text-align: center;
      padding: 30px 20px;
      border-radius: 12px;
      background: white;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .step-number {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #667eea;
      color: white;
      font-size: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }

    .step-card h3 {
      font-size: 1.3rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 16px;
    }

    .step-card p {
      color: #666;
      line-height: 1.6;
    }

    .section-header {
      text-align: center;
      margin-bottom: 50px;
    }

    .section-header p {
      color: #666;
      font-size: 1.1rem;
      margin-top: 12px;
    }

    .loading-container,
    .error-container,
    .empty-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }

    .error-message,
    .empty-message {
      max-width: 400px;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .sales-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 24px;
    }

    .sale-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .sale-card:hover {
      transform: translateY(-5px);
    }

    .sale-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .sale-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .sold-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: #22c55e;
      color: white;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .sale-content {
      padding: 20px;
    }

    .sale-content h3 {
      font-size: 1.2rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }

    .sale-location {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 12px;
    }

    .sale-details {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .sale-price {
      font-size: 1.3rem;
      font-weight: 700;
      color: #667eea;
    }

    .sale-type {
      background: #f1f5f9;
      color: #475569;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
    }

    .sale-specs {
      display: flex;
      gap: 12px;
      font-size: 0.85rem;
      color: #666;
    }

    .cta-section {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 80px 20px;
      text-align: center;
    }

    .cta-content h2 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 20px;
    }

    .cta-content p {
      font-size: 1.2rem;
      opacity: 0.9;
      margin-bottom: 40px;
      max-width: 600px;
      margin-left: auto;
      margin-right: auto;
    }

    .cta-actions {
      display: flex;
      gap: 20px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .large-btn {
      font-size: 1.1rem;
      padding: 16px 32px;
    }

    .btn {
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.3);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    @media (max-width: 768px) {
      .hero-content h1 {
        font-size: 2.5rem;
      }

      .hero-actions {
        flex-direction: column;
        align-items: center;
      }

      .cta-btn,
      .large-btn {
        width: 100%;
        max-width: 300px;
      }

      .benefits-section,
      .how-it-works-section,
      .recent-sales-section,
      .cta-section {
        padding: 60px 16px;
      }

      .benefits-grid,
      .steps-grid {
        grid-template-columns: 1fr;
      }

      .sales-grid {
        grid-template-columns: 1fr;
      }

      .cta-content h2 {
        font-size: 2rem;
      }

      .cta-actions {
        flex-direction: column;
        align-items: center;
      }
    }
  `]
})
export class SellPropertiesComponent implements OnInit {
  recentSales: Property[] = [];
  isLoading = false;
  error = '';

  // Expose enums to template
  PropertyType = PropertyType;

  constructor(
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadRecentSales();
  }

  loadRecentSales(): void {
    this.isLoading = true;
    this.error = '';

    // Load recently sold properties (you might want to add a 'sold' status to your model)
    const filter = {
      listingType: ListingType.Sale
      // Add sold status filter when available
    };

    this.apiService.getProperties(filter).subscribe({
      next: (properties) => {
        // For demo purposes, take first 6 properties as "recent sales"
        this.recentSales = properties.slice(0, 6);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load recent sales:', error);
        this.error = 'Failed to load recent sales. Please try again.';
        this.isLoading = false;
      }
    });
  }

  getSaleImage(sale: Property): string {
    return sale.images && sale.images.length > 0 
      ? sale.images[0].filePath 
      : '/assets/images/property-placeholder.jpg';
  }

  getPropertyTypeName(type: PropertyType): string {
    switch (type) {
      case PropertyType.House: return 'House';
      case PropertyType.Apartment: return 'Apartment';
      case PropertyType.Villa: return 'Villa';
      case PropertyType.Townhouse: return 'Townhouse';
      case PropertyType.Commercial: return 'Commercial';
      case PropertyType.Plot: return 'Plot/Land';
      default: return 'Property';
    }
  }

  trackBySaleId(index: number, sale: Property): number {
    return sale.id;
  }
}