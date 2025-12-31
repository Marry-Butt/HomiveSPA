import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Property, PropertyType } from '../../../models/property.interface';

@Component({
  selector: 'app-property-management',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="property-management-container">
      <div class="header">
        <h1>My Properties</h1>
        <button class="btn-primary" routerLink="/dashboard/property-form">
          + Add New Property
        </button>
      </div>

      <div class="stats-grid" *ngIf="properties.length > 0">
        <div class="stat-card">
          <div class="stat-number">{{ properties.length }}</div>
          <div class="stat-label">Total Properties</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ activeProperties }}</div>
          <div class="stat-label">Active Listings</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ averagePrice | currency }}</div>
          <div class="stat-label">Average Price</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ totalValue | currency }}</div>
          <div class="stat-label">Total Value</div>
        </div>
      </div>

      <div class="properties-section">
        <div class="section-header">
          <h2>Your Properties</h2>
          <div class="view-controls">
            <button 
              class="view-btn" 
              [class.active]="viewMode === 'grid'"
              (click)="viewMode = 'grid'">
              Grid
            </button>
            <button 
              class="view-btn" 
              [class.active]="viewMode === 'list'"
              (click)="viewMode = 'list'">
              List
            </button>
          </div>
        </div>

        <div *ngIf="loading" class="loading">
          Loading your properties...
        </div>

        <div *ngIf="!loading && properties.length === 0" class="empty-state">
          <div class="empty-icon">🏠</div>
          <h3>No Properties Yet</h3>
          <p>Start building your property portfolio by adding your first listing.</p>
          <button class="btn-primary" routerLink="/dashboard/property-form">
            Add Your First Property
          </button>
        </div>

        <div *ngIf="!loading && properties.length > 0" 
             class="properties-grid" 
             [class.list-view]="viewMode === 'list'">
          <div *ngFor="let property of properties" class="property-card">
            <div class="property-image">
              <img 
                [src]="getPropertyImage(property)" 
                [alt]="property.title"
                (error)="onImageError($event)">
              <div class="property-type-badge">{{ getPropertyTypeLabel(property.type) }}</div>
            </div>
            
            <div class="property-content">
              <h3>{{ property.title }}</h3>
              <p class="property-location">📍 {{ property.location }}, {{ property.city }}</p>
              <p class="property-price">{{ property.price | currency }}</p>
              <p class="property-details">
                🛏️ {{ property.bedrooms }} beds • 🚿 {{ property.bathrooms }} baths • 
                📐 {{ property.areaSquareFeet | number }} sq ft
              </p>
              <p class="property-date">Listed: {{ property.createdDate | date:'mediumDate' }}</p>
            </div>

            <div class="property-actions">
              <button class="btn-secondary" (click)="editProperty(property.id)">
                ✏️ Edit
              </button>
              <button class="btn-secondary" [routerLink]="['/properties', property.id]">
                👁️ View
              </button>
              <button class="btn-danger" (click)="confirmDelete(property)">
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div *ngIf="showDeleteModal" class="modal-overlay" (click)="cancelDelete()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h3>Confirm Delete</h3>
          <p>Are you sure you want to delete "{{ propertyToDelete?.title }}"?</p>
          <p class="warning">This action cannot be undone.</p>
          <div class="modal-actions">
            <button class="btn-secondary" (click)="cancelDelete()">Cancel</button>
            <button class="btn-danger" (click)="deleteProperty()" [disabled]="deleting">
              {{ deleting ? 'Deleting...' : 'Delete Property' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .property-management-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .header h1 {
      color: #333;
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      border: 1px solid #e1e5e9;
      text-align: center;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: bold;
      color: #667eea;
      margin-bottom: 8px;
    }

    .stat-label {
      color: #666;
      font-size: 0.9rem;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .section-header h2 {
      color: #333;
      margin: 0;
    }

    .view-controls {
      display: flex;
      gap: 8px;
    }

    .view-btn {
      padding: 8px 16px;
      border: 1px solid #ddd;
      background: white;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .view-btn.active {
      background: #667eea;
      color: white;
      border-color: #667eea;
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #f8f9fa;
      border-radius: 12px;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
    }

    .empty-state h3 {
      color: #333;
      margin-bottom: 12px;
    }

    .empty-state p {
      color: #666;
      margin-bottom: 24px;
    }

    .properties-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .properties-grid.list-view {
      grid-template-columns: 1fr;
    }

    .property-card {
      background: white;
      border-radius: 12px;
      border: 1px solid #e1e5e9;
      overflow: hidden;
      transition: all 0.2s ease;
    }

    .property-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }

    .list-view .property-card {
      display: flex;
      align-items: center;
    }

    .property-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .list-view .property-image {
      width: 200px;
      height: 150px;
      flex-shrink: 0;
    }

    .property-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .property-type-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(102, 126, 234, 0.9);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .property-content {
      padding: 20px;
      flex-grow: 1;
    }

    .list-view .property-content {
      padding: 16px 20px;
    }

    .property-content h3 {
      color: #333;
      margin: 0 0 8px 0;
      font-size: 1.2rem;
    }

    .property-location {
      color: #666;
      margin: 0 0 8px 0;
      font-size: 0.9rem;
    }

    .property-price {
      color: #667eea;
      font-weight: bold;
      font-size: 1.3rem;
      margin: 0 0 8px 0;
    }

    .property-details {
      color: #666;
      margin: 0 0 8px 0;
      font-size: 0.9rem;
    }

    .property-date {
      color: #999;
      margin: 0;
      font-size: 0.8rem;
    }

    .property-actions {
      padding: 16px 20px;
      border-top: 1px solid #f0f0f0;
      display: flex;
      gap: 8px;
    }

    .list-view .property-actions {
      flex-direction: column;
      border-top: none;
      border-left: 1px solid #f0f0f0;
      padding: 16px;
      width: 140px;
      flex-shrink: 0;
    }

    .btn-primary,
    .btn-secondary,
    .btn-danger {
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      border: none;
      font-size: 0.9rem;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background: #5a6fd8;
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #667eea;
      border: 1px solid #e1e5e9;
    }

    .btn-secondary:hover {
      background: #e9ecef;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-danger:hover {
      background: #c82333;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      padding: 30px;
      border-radius: 12px;
      max-width: 400px;
      width: 90%;
    }

    .modal-content h3 {
      color: #333;
      margin: 0 0 16px 0;
    }

    .modal-content p {
      color: #666;
      margin: 0 0 8px 0;
    }

    .warning {
      color: #dc3545 !important;
      font-weight: 500;
    }

    .modal-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
    }

    .modal-actions button {
      flex: 1;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .section-header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .properties-grid {
        grid-template-columns: 1fr;
      }

      .list-view .property-card {
        flex-direction: column;
      }

      .list-view .property-image {
        width: 100%;
        height: 200px;
      }

      .list-view .property-actions {
        flex-direction: row;
        border-left: none;
        border-top: 1px solid #f0f0f0;
        width: 100%;
      }
    }
  `]
})
export class PropertyManagementComponent implements OnInit {
  properties: Property[] = [];
  loading = true;
  viewMode: 'grid' | 'list' = 'grid';
  showDeleteModal = false;
  propertyToDelete: Property | null = null;
  deleting = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUserProperties();
  }

  loadUserProperties(): void {
    this.loading = true;
    const currentUser = this.authService.currentUser;
    
    if (currentUser) {
      this.apiService.getUserProperties(currentUser.id).subscribe({
        next: (properties) => {
          this.properties = properties;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading properties:', error);
          this.loading = false;
        }
      });
    } else {
      this.loading = false;
    }
  }

  get activeProperties(): number {
    return this.properties.length; // All properties are considered active for now
  }

  get averagePrice(): number {
    if (this.properties.length === 0) return 0;
    const total = this.properties.reduce((sum, prop) => sum + prop.price, 0);
    return total / this.properties.length;
  }

  get totalValue(): number {
    return this.properties.reduce((sum, prop) => sum + prop.price, 0);
  }

  getPropertyImage(property: Property): string {
    if (property.images && property.images.length > 0) {
      return property.images[0].filePath;
    }
    return '/assets/images/property-placeholder.jpg';
  }

  onImageError(event: any): void {
    event.target.src = '/assets/images/property-placeholder.jpg';
  }

  getPropertyTypeLabel(type: PropertyType): string {
    switch (type) {
      case PropertyType.House:
        return 'House';
      case PropertyType.Apartment:
        return 'Apartment';
      case PropertyType.Plot:
        return 'Plot';
      default:
        return 'Unknown';
    }
  }

  editProperty(propertyId: number): void {
    // Navigate to property form with edit mode
    window.location.href = `/dashboard/property-form?id=${propertyId}`;
  }

  confirmDelete(property: Property): void {
    this.propertyToDelete = property;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.propertyToDelete = null;
  }

  deleteProperty(): void {
    if (!this.propertyToDelete) return;

    this.deleting = true;
    this.apiService.deleteProperty(this.propertyToDelete.id).subscribe({
      next: () => {
        this.properties = this.properties.filter(p => p.id !== this.propertyToDelete!.id);
        this.showDeleteModal = false;
        this.propertyToDelete = null;
        this.deleting = false;
      },
      error: (error) => {
        console.error('Error deleting property:', error);
        this.deleting = false;
      }
    });
  }
}