import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormsModule } from '@angular/forms';

import { Property, PropertySearchFilter, PropertyType } from '../../../models/property.interface';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { PropertyCardComponent } from '../../../shared/components/property-card/property-card.component';
import { FilterPanelComponent } from '../../../shared/components/filter-panel/filter-panel.component';
import { SearchBarComponent } from '../../../shared/components/search-bar/search-bar.component';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    PropertyCardComponent,
    FilterPanelComponent,
    SearchBarComponent
  ],
  template: `
    <div class="property-list-container">
      <!-- Header Section -->
      <div class="header-section">
        <div class="title-section">
          <h1>Properties</h1>
          <p class="subtitle" *ngIf="properties.length > 0">
            {{ filteredProperties.length }} of {{ properties.length }} properties
          </p>
        </div>
        
        <!-- View Toggle -->
        <div class="view-controls">
          <button 
            class="view-toggle"
            [class.active]="viewMode === 'grid'"
            (click)="setViewMode('grid')"
            title="Grid view"
          >
            <span class="grid-icon">⊞</span>
          </button>
          <button 
            class="view-toggle"
            [class.active]="viewMode === 'list'"
            (click)="setViewMode('list')"
            title="List view"
          >
            <span class="list-icon">☰</span>
          </button>
        </div>
      </div>

      <!-- Search and Filters -->
      <div class="search-section">
        <app-search-bar 
          (search)="onSearchChange($event)"
          [placeholder]="'Search properties by location, title...'"
        ></app-search-bar>
        
        <button 
          class="filter-toggle"
          (click)="toggleFilters()"
          [class.active]="showFilters"
        >
          <span>Filters</span>
          <span class="filter-icon">🔽</span>
        </button>
      </div>

      <!-- Filter Panel -->
      <div class="filter-section" [class.show]="showFilters">
        <app-filter-panel
          [isExpanded]="showFilters"
          (filtersChanged)="onFiltersChange($event)"
          (toggleExpanded)="onFilterToggle($event)"
        ></app-filter-panel>
      </div>

      <!-- Loading State -->
      <div class="loading-container" *ngIf="isLoading">
        <div class="loading-spinner"></div>
        <p>Loading properties...</p>
      </div>

      <!-- Error State -->
      <div class="error-container" *ngIf="error && !isLoading">
        <div class="error-icon">⚠️</div>
        <h3>Error Loading Properties</h3>
        <p>{{ error }}</p>
        <button class="retry-button" (click)="loadProperties()">
          Try Again
        </button>
      </div>

      <!-- Empty State -->
      <div class="empty-container" *ngIf="!isLoading && !error && filteredProperties.length === 0 && properties.length === 0">
        <div class="empty-icon">🏠</div>
        <h3>No Properties Available</h3>
        <p>There are currently no properties listed. Check back later!</p>
      </div>

      <!-- No Results State -->
      <div class="empty-container" *ngIf="!isLoading && !error && filteredProperties.length === 0 && properties.length > 0">
        <div class="empty-icon">🔍</div>
        <h3>No Properties Found</h3>
        <p>Try adjusting your search criteria or filters.</p>
        <button class="clear-button" (click)="clearAllFilters()">
          Clear All Filters
        </button>
      </div>

      <!-- Properties Grid/List -->
      <div 
        class="properties-container"
        [class.grid-view]="viewMode === 'grid'"
        [class.list-view]="viewMode === 'list'"
        *ngIf="!isLoading && !error && filteredProperties.length > 0"
      >
        <app-property-card
          *ngFor="let property of paginatedProperties; trackBy: trackByPropertyId"
          [property]="property"
          [viewMode]="viewMode"
          [isFavorited]="isPropertyFavorited(property.id)"
          (propertyClick)="onPropertyClick(property)"
          (favoriteToggle)="onFavoriteToggle(property)"
        ></app-property-card>
      </div>

      <!-- Pagination -->
      <div class="pagination-container" *ngIf="!isLoading && !error && filteredProperties.length > pageSize">
        <div class="pagination-info">
          Showing {{ getStartIndex() + 1 }}-{{ getEndIndex() }} of {{ filteredProperties.length }} properties
        </div>
        
        <div class="pagination-controls">
          <button 
            class="page-button"
            (click)="goToPage(currentPage - 1)"
            [disabled]="currentPage === 1"
          >
            Previous
          </button>
          
          <button
            *ngFor="let page of getVisiblePages()"
            class="page-button"
            [class.active]="page === currentPage"
            (click)="goToPage(page)"
          >
            {{ page }}
          </button>
          
          <button 
            class="page-button"
            (click)="goToPage(currentPage + 1)"
            [disabled]="currentPage === totalPages"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .property-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 24px;
    }

    .title-section h1 {
      margin: 0 0 4px 0;
      font-size: 32px;
      font-weight: 700;
      color: #333;
    }

    .subtitle {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .view-controls {
      display: flex;
      gap: 8px;
    }

    .view-toggle {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 8px 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 16px;
    }

    .view-toggle:hover {
      background: #e9ecef;
    }

    .view-toggle.active {
      background: #007bff;
      border-color: #007bff;
      color: white;
    }

    .search-section {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
      align-items: center;
    }

    .search-section app-search-bar {
      flex: 1;
    }

    .filter-toggle {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 10px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .filter-toggle:hover {
      background: #e9ecef;
    }

    .filter-toggle.active {
      background: #007bff;
      border-color: #007bff;
      color: white;
    }

    .filter-icon {
      font-size: 12px;
      transition: transform 0.2s ease;
    }

    .filter-toggle.active .filter-icon {
      transform: rotate(180deg);
    }

    .filter-section {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease;
      margin-bottom: 0;
    }

    .filter-section.show {
      max-height: 500px;
      margin-bottom: 24px;
    }

    .loading-container,
    .error-container,
    .empty-container {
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

    .error-icon,
    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .error-container h3,
    .empty-container h3 {
      margin: 0 0 8px 0;
      color: #333;
    }

    .error-container p,
    .empty-container p {
      margin: 0 0 16px 0;
      color: #666;
    }

    .retry-button,
    .clear-button {
      background: #007bff;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 10px 20px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.2s ease;
    }

    .retry-button:hover,
    .clear-button:hover {
      background: #0056b3;
    }

    .properties-container {
      margin-bottom: 32px;
    }

    .properties-container.grid-view {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .properties-container.list-view {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      border-top: 1px solid #dee2e6;
    }

    .pagination-info {
      color: #666;
      font-size: 14px;
    }

    .pagination-controls {
      display: flex;
      gap: 8px;
    }

    .page-button {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 8px 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 14px;
      min-width: 40px;
    }

    .page-button:hover:not(:disabled) {
      background: #e9ecef;
    }

    .page-button.active {
      background: #007bff;
      border-color: #007bff;
      color: white;
    }

    .page-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .property-list-container {
        padding: 16px;
      }

      .header-section {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .view-controls {
        align-self: flex-end;
      }

      .search-section {
        flex-direction: column;
        align-items: stretch;
      }

      .properties-container.grid-view {
        grid-template-columns: 1fr;
      }

      .pagination-container {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .pagination-controls {
        justify-content: center;
        flex-wrap: wrap;
      }
    }

    @media (max-width: 480px) {
      .title-section h1 {
        font-size: 24px;
      }

      .properties-container.grid-view {
        gap: 16px;
      }
    }
  `]
})
export class PropertyListComponent implements OnInit, OnDestroy {
  properties: Property[] = [];
  filteredProperties: Property[] = [];
  paginatedProperties: Property[] = [];
  
  searchFilters: PropertySearchFilter = {};
  searchQuery: string = '';
  viewMode: 'grid' | 'list' = 'grid';
  showFilters: boolean = false;
  
  // Pagination
  currentPage: number = 1;
  pageSize: number = 12;
  totalPages: number = 1;
  
  // State
  isLoading: boolean = false;
  error: string | null = null;
  
  // User favorites
  userFavorites: number[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProperties();
    this.loadUserFavorites();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProperties(): void {
    this.isLoading = true;
    this.error = null;
    
    this.apiService.getProperties()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (properties) => {
          this.properties = properties;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading properties:', error);
          this.error = 'Failed to load properties. Please try again.';
          this.isLoading = false;
        }
      });
  }

  loadUserFavorites(): void {
    if (this.authService.isAuthenticated) {
      // TODO: Implement user favorites API call
      // For now, use empty array
      this.userFavorites = [];
    }
  }

  onSearchChange(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  onFiltersChange(filters: PropertySearchFilter): void {
    this.searchFilters = { ...filters };
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchFilters = {};
    this.applyFilters();
  }

  clearAllFilters(): void {
    this.searchQuery = '';
    this.searchFilters = {};
    this.applyFilters();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  onFilterToggle(expanded: boolean): void {
    this.showFilters = expanded;
  }

  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
    // Save preference to localStorage
    localStorage.setItem('propertyListViewMode', mode);
  }

  applyFilters(): void {
    let filtered = [...this.properties];

    // Apply search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(property =>
        property.title.toLowerCase().includes(query) ||
        property.location.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query) ||
        property.description.toLowerCase().includes(query)
      );
    }

    // Apply filters
    if (this.searchFilters.location) {
      const location = this.searchFilters.location.toLowerCase();
      filtered = filtered.filter(property =>
        property.location.toLowerCase().includes(location) ||
        property.city.toLowerCase().includes(location) ||
        (property.zipCode && property.zipCode.toLowerCase().includes(location))
      );
    }

    if (this.searchFilters.minPrice !== undefined) {
      filtered = filtered.filter(property => property.price >= this.searchFilters.minPrice!);
    }

    if (this.searchFilters.maxPrice !== undefined) {
      filtered = filtered.filter(property => property.price <= this.searchFilters.maxPrice!);
    }

    if (this.searchFilters.type !== undefined) {
      filtered = filtered.filter(property => property.type === this.searchFilters.type);
    }

    this.filteredProperties = filtered;
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredProperties.length / this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedProperties = this.filteredProperties.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  getVisiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, this.currentPage - 2);
      const end = Math.min(this.totalPages, start + maxVisible - 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  }

  getStartIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  getEndIndex(): number {
    return Math.min(this.getStartIndex() + this.pageSize, this.filteredProperties.length);
  }

  onPropertyClick(property: Property): void {
    this.router.navigate(['/properties', property.id]);
  }

  onFavoriteToggle(property: Property): void {
    if (!this.authService.isAuthenticated) {
      this.router.navigate(['/auth/login']);
      return;
    }

    const isFavorited = this.isPropertyFavorited(property.id);
    
    if (isFavorited) {
      this.userFavorites = this.userFavorites.filter(id => id !== property.id);
    } else {
      this.userFavorites.push(property.id);
    }

    // TODO: Call API to update user favorites
    console.log('Favorite toggled for property:', property.id, 'New state:', !isFavorited);
  }

  isPropertyFavorited(propertyId: number): boolean {
    return this.userFavorites.includes(propertyId);
  }

  trackByPropertyId(index: number, property: Property): number {
    return property.id;
  }
}