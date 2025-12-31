import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Property, PropertySearchFilter, ListingType, PropertyType } from '../../../models/property.interface';
import { PropertyCardComponent } from '../../../shared/components/property-card/property-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-rent-properties',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule, 
    PropertyCardComponent,
    LoadingSpinnerComponent
  ],
  template: `
    <div class="rent-properties-container">
      <!-- Hero Section -->
      <div class="hero-section">
        <div class="hero-content">
          <h1>Properties for Rent</h1>
          <p>Find your perfect rental home from our extensive collection of available properties</p>
        </div>
      </div>

      <!-- Search and Filter Section -->
      <div class="search-section">
        <div class="container">
          <form [formGroup]="searchForm" class="search-form">
            <div class="search-row">
              <div class="search-group">
                <label for="location">Location</label>
                <input
                  type="text"
                  id="location"
                  formControlName="location"
                  class="form-control"
                  placeholder="Enter city or area"
                  (input)="onSearchChange()"
                />
              </div>

              <div class="search-group">
                <label for="type">Property Type</label>
                <select
                  id="type"
                  formControlName="type"
                  class="form-control"
                  (change)="onSearchChange()"
                >
                  <option value="">All Types</option>
                  <option [value]="PropertyType.House">House</option>
                  <option [value]="PropertyType.Apartment">Apartment</option>
                  <option [value]="PropertyType.Villa">Villa</option>
                  <option [value]="PropertyType.Townhouse">Townhouse</option>
                  <option [value]="PropertyType.Commercial">Commercial</option>
                </select>
              </div>

              <div class="search-group">
                <label for="minRent">Min Monthly Rent</label>
                <input
                  type="number"
                  id="minRent"
                  formControlName="minRent"
                  class="form-control"
                  placeholder="Min Rent"
                  (input)="onSearchChange()"
                />
              </div>

              <div class="search-group">
                <label for="maxRent">Max Monthly Rent</label>
                <input
                  type="number"
                  id="maxRent"
                  formControlName="maxRent"
                  class="form-control"
                  placeholder="Max Rent"
                  (input)="onSearchChange()"
                />
              </div>
            </div>

            <div class="search-row">
              <div class="search-group">
                <label for="bedrooms">Bedrooms</label>
                <select
                  id="bedrooms"
                  formControlName="bedrooms"
                  class="form-control"
                  (change)="onSearchChange()"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>

              <div class="search-group">
                <label for="bathrooms">Bathrooms</label>
                <select
                  id="bathrooms"
                  formControlName="bathrooms"
                  class="form-control"
                  (change)="onSearchChange()"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div class="search-group">
                <button
                  type="button"
                  class="btn btn-primary search-btn"
                  (click)="searchProperties()"
                  [disabled]="isLoading"
                >
                  <span *ngIf="!isLoading">🔍 Search</span>
                  <span *ngIf="isLoading">Searching...</span>
                </button>
              </div>

              <div class="search-group">
                <button
                  type="button"
                  class="btn btn-secondary"
                  (click)="clearFilters()"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <!-- Rental Tips Section -->
      <div class="tips-section">
        <div class="container">
          <h2>Rental Tips</h2>
          <div class="tips-grid">
            <div class="tip-card">
              <div class="tip-icon">📋</div>
              <h3>Prepare Documents</h3>
              <p>Have your ID, proof of income, and references ready for quick application processing.</p>
            </div>
            <div class="tip-card">
              <div class="tip-icon">🏠</div>
              <h3>Visit in Person</h3>
              <p>Always schedule a viewing to inspect the property condition and neighborhood.</p>
            </div>
            <div class="tip-card">
              <div class="tip-icon">💰</div>
              <h3>Budget Wisely</h3>
              <p>Consider additional costs like utilities, maintenance, and security deposits.</p>
            </div>
            <div class="tip-card">
              <div class="tip-icon">📝</div>
              <h3>Read the Lease</h3>
              <p>Carefully review all terms and conditions before signing the rental agreement.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Results Section -->
      <div class="results-section">
        <div class="container">
          <div class="results-header">
            <h2>Available Rentals</h2>
            <div class="results-count" *ngIf="!isLoading">
              {{ filteredProperties.length }} properties available
            </div>
          </div>

          <!-- Loading State -->
          <div *ngIf="isLoading" class="loading-container">
            <app-loading-spinner></app-loading-spinner>
            <p>Loading rental properties...</p>
          </div>

          <!-- Error State -->
          <div *ngIf="error && !isLoading" class="error-container">
            <div class="error-message">
              <h3>Oops! Something went wrong</h3>
              <p>{{ error }}</p>
              <button class="btn btn-primary" (click)="loadProperties()">
                Try Again
              </button>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading && !error && filteredProperties.length === 0" class="empty-container">
            <div class="empty-message">
              <div class="empty-icon">🏠</div>
              <h3>No rental properties found</h3>
              <p>Try adjusting your search criteria or check back later for new listings.</p>
              <button class="btn btn-primary" (click)="clearFilters()">
                Clear Filters
              </button>
            </div>
          </div>

          <!-- Properties Grid -->
          <div *ngIf="!isLoading && !error && filteredProperties.length > 0" class="properties-grid">
            <app-property-card
              *ngFor="let property of filteredProperties; trackBy: trackByPropertyId"
              [property]="property"
              [showActions]="true"
              [isRental]="true"
            ></app-property-card>
          </div>

          <!-- Load More Button -->
          <div *ngIf="hasMoreProperties && !isLoading" class="load-more-container">
            <button class="btn btn-secondary" (click)="loadMoreProperties()">
              Load More Properties
            </button>
          </div>
        </div>
      </div>

      <!-- CTA Section -->
      <div class="cta-section">
        <div class="container">
          <div class="cta-content">
            <h2>Have a Property to Rent?</h2>
            <p>List your property and find reliable tenants quickly</p>
            <div class="cta-actions">
              <a routerLink="/properties/add" class="btn btn-primary large-btn">
                📝 List for Rent
              </a>
              <a routerLink="/contact" class="btn btn-secondary large-btn">
                💬 Get Help
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .rent-properties-container {
      min-height: 100vh;
    }

    .hero-section {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 80px 20px 60px;
      text-align: center;
    }

    .hero-content h1 {
      font-size: 3rem;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .hero-content p {
      font-size: 1.2rem;
      opacity: 0.9;
      max-width: 600px;
      margin: 0 auto;
    }

    .search-section {
      background: white;
      padding: 40px 20px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .search-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .search-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      align-items: end;
    }

    .search-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .search-group label {
      font-weight: 500;
      color: #333;
      font-size: 0.9rem;
    }

    .form-control {
      padding: 12px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #10b981;
    }

    .search-btn {
      height: 48px;
      margin-top: 22px;
    }

    .tips-section {
      background: #f0fdf4;
      padding: 60px 20px;
    }

    .tips-section h2 {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 40px;
    }

    .tips-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;
    }

    .tip-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .tip-card:hover {
      transform: translateY(-5px);
    }

    .tip-icon {
      font-size: 2.5rem;
      margin-bottom: 16px;
    }

    .tip-card h3 {
      font-size: 1.2rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 12px;
    }

    .tip-card p {
      color: #666;
      line-height: 1.6;
      font-size: 0.9rem;
    }

    .results-section {
      padding: 40px 20px;
      background: #f8f9fa;
      min-height: 400px;
    }

    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .results-header h2 {
      font-size: 2rem;
      font-weight: 600;
      color: #333;
    }

    .results-count {
      color: #666;
      font-size: 1rem;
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

    .error-message h3,
    .empty-message h3 {
      font-size: 1.5rem;
      color: #333;
      margin-bottom: 12px;
    }

    .error-message p,
    .empty-message p {
      color: #666;
      margin-bottom: 24px;
      line-height: 1.6;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .properties-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }

    .load-more-container {
      display: flex;
      justify-content: center;
      padding: 20px;
    }

    .cta-section {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 60px 20px;
      text-align: center;
    }

    .cta-content h2 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .cta-content p {
      font-size: 1.2rem;
      opacity: 0.9;
      margin-bottom: 32px;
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
      background: #10b981;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #059669;
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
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

      .search-section {
        padding: 24px 16px;
      }

      .search-row {
        grid-template-columns: 1fr;
      }

      .tips-section {
        padding: 40px 16px;
      }

      .tips-grid {
        grid-template-columns: 1fr;
      }

      .results-header {
        flex-direction: column;
        gap: 12px;
        text-align: center;
      }

      .results-header h2 {
        font-size: 1.5rem;
      }

      .properties-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .cta-section {
        padding: 40px 16px;
      }

      .cta-content h2 {
        font-size: 2rem;
      }

      .cta-actions {
        flex-direction: column;
        align-items: center;
      }

      .large-btn {
        width: 100%;
        max-width: 300px;
      }
    }
  `]
})
export class RentPropertiesComponent implements OnInit {
  properties: Property[] = [];
  filteredProperties: Property[] = [];
  searchForm: FormGroup;
  isLoading = false;
  error = '';
  hasMoreProperties = false;
  currentPage = 1;
  pageSize = 12;

  // Expose enums to template
  PropertyType = PropertyType;
  ListingType = ListingType;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService
  ) {
    this.searchForm = this.fb.group({
      location: [''],
      type: [''],
      minRent: [''],
      maxRent: [''],
      bedrooms: [''],
      bathrooms: ['']
    });
  }

  ngOnInit(): void {
    this.loadProperties();
  }

  loadProperties(): void {
    this.isLoading = true;
    this.error = '';

    // Create filter for rental properties only
    const filter: PropertySearchFilter = {
      listingType: ListingType.Rent
    };

    this.apiService.getProperties(filter).subscribe({
      next: (properties) => {
        this.properties = properties;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load properties:', error);
        this.error = 'Failed to load rental properties. Please try again.';
        this.isLoading = false;
      }
    });
  }

  onSearchChange(): void {
    // Debounce search to avoid too many API calls
    setTimeout(() => {
      this.applyFilters();
    }, 300);
  }

  searchProperties(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.properties];

    const formValue = this.searchForm.value;

    // Apply location filter
    if (formValue.location) {
      const location = formValue.location.toLowerCase();
      filtered = filtered.filter(property => 
        property.location.toLowerCase().includes(location) ||
        property.city.toLowerCase().includes(location)
      );
    }

    // Apply property type filter
    if (formValue.type !== '') {
      filtered = filtered.filter(property => property.type === parseInt(formValue.type));
    }

    // Apply rent filters
    if (formValue.minRent) {
      filtered = filtered.filter(property => property.price >= formValue.minRent);
    }

    if (formValue.maxRent) {
      filtered = filtered.filter(property => property.price <= formValue.maxRent);
    }

    // Apply bedroom filter
    if (formValue.bedrooms) {
      filtered = filtered.filter(property => property.bedrooms >= parseInt(formValue.bedrooms));
    }

    // Apply bathroom filter
    if (formValue.bathrooms) {
      filtered = filtered.filter(property => property.bathrooms >= parseInt(formValue.bathrooms));
    }

    this.filteredProperties = filtered;
  }

  clearFilters(): void {
    this.searchForm.reset();
    this.filteredProperties = [...this.properties];
  }

  loadMoreProperties(): void {
    // Implement pagination if needed
    this.currentPage++;
    // Load more properties logic here
  }

  trackByPropertyId(index: number, property: Property): number {
    return property.id;
  }
}