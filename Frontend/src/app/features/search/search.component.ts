import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { FilterPanelComponent } from '../../shared/components/filter-panel/filter-panel.component';
import { SearchResultsComponent } from '../../shared/components/search-results/search-results.component';
import { AdvancedSearchModalComponent } from '../../shared/components/advanced-search-modal/advanced-search-modal.component';
import { Property, PropertySearchFilter } from '../../models/property.interface';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    SearchBarComponent,
    FilterPanelComponent,
    SearchResultsComponent,
    AdvancedSearchModalComponent
  ],
  template: `
    <div class="search-page">
      <!-- Search Header -->
      <div class="search-header">
        <div class="search-title-section">
          <h1>Find Your Perfect Property</h1>
          <p>Search through thousands of properties to find your dream home</p>
        </div>

        <!-- Main Search Bar -->
        <div class="main-search-bar">
          <app-search-bar
            [isSearching]="isSearching"
            (search)="onSearch($event)"
            (suggestionSelected)="onSearch($event)"
          ></app-search-bar>
          
          <button 
            class="advanced-search-button"
            (click)="openAdvancedSearch()"
          >
            Advanced Search
          </button>
        </div>
      </div>

      <!-- Search Content -->
      <div class="search-content">
        <!-- Filter Panel -->
        <aside class="filter-sidebar">
          <app-filter-panel
            [isExpanded]="isFilterPanelExpanded"
            (filtersChanged)="onFiltersChanged($event)"
            (toggleExpanded)="onFilterPanelToggle($event)"
          ></app-filter-panel>
        </aside>

        <!-- Results Section -->
        <main class="results-section">
          <app-search-results
            [properties]="searchResults"
            [isSearching]="isSearching"
            [searchQuery]="currentSearchQuery"
            [totalResults]="totalResults"
            (propertySelected)="onPropertySelected($event)"
            (favoriteToggled)="onFavoriteToggled($event)"
            (clearSearchRequested)="onClearSearch()"
            (sortChanged)="onSortChanged($event)"
            (pageChanged)="onPageChanged($event)"
            (pageSizeChanged)="onPageSizeChanged($event)"
          ></app-search-results>
        </main>
      </div>

      <!-- Advanced Search Modal -->
      <app-advanced-search-modal
        [isOpen]="isAdvancedSearchOpen"
        (closeRequested)="closeAdvancedSearch()"
        (searchRequested)="onAdvancedSearch($event)"
      ></app-advanced-search-modal>

      <!-- Mobile Filter Toggle -->
      <button 
        class="mobile-filter-toggle"
        (click)="toggleMobileFilters()"
        [class.active]="isFilterPanelExpanded"
      >
        <span class="filter-icon">⚙️</span>
        Filters
      </button>
    </div>
  `,
  styles: [`
    .search-page {
      min-height: 100vh;
      background: #f8f9fa;
    }

    .search-header {
      background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
      color: white;
      padding: 40px 20px;
      text-align: center;
    }

    .search-title-section {
      margin-bottom: 32px;
    }

    .search-title-section h1 {
      margin: 0 0 12px 0;
      font-size: 36px;
      font-weight: 700;
    }

    .search-title-section p {
      margin: 0;
      font-size: 18px;
      opacity: 0.9;
    }

    .main-search-bar {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      max-width: 800px;
      margin: 0 auto;
    }

    .advanced-search-button {
      padding: 12px 20px;
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 500;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .advanced-search-button:hover {
      background: rgba(255, 255, 255, 0.3);
      border-color: rgba(255, 255, 255, 0.5);
    }

    .search-content {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 24px;
      max-width: 1400px;
      margin: 0 auto;
      padding: 24px 20px;
    }

    .filter-sidebar {
      position: sticky;
      top: 24px;
      height: fit-content;
    }

    .results-section {
      min-height: 400px;
    }

    .mobile-filter-toggle {
      display: none;
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 12px 16px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 25px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
      z-index: 100;
      transition: all 0.2s ease;
    }

    .mobile-filter-toggle:hover {
      background: #0056b3;
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0, 123, 255, 0.4);
    }

    .mobile-filter-toggle.active {
      background: #28a745;
    }

    .filter-icon {
      margin-right: 6px;
    }

    @media (max-width: 1024px) {
      .search-content {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .filter-sidebar {
        position: static;
        order: 2;
      }

      .results-section {
        order: 1;
      }

      .mobile-filter-toggle {
        display: flex;
        align-items: center;
      }
    }

    @media (max-width: 768px) {
      .search-header {
        padding: 24px 16px;
      }

      .search-title-section h1 {
        font-size: 28px;
      }

      .search-title-section p {
        font-size: 16px;
      }

      .main-search-bar {
        flex-direction: column;
        gap: 12px;
      }

      .advanced-search-button {
        width: 100%;
        max-width: 600px;
      }

      .search-content {
        padding: 16px;
      }
    }
  `]
})
export class SearchComponent implements OnInit {
  searchResults: Property[] = [];
  allProperties: Property[] = [];
  isSearching: boolean = false;
  currentSearchQuery: string = '';
  totalResults: number = 0;
  isFilterPanelExpanded: boolean = true;
  isAdvancedSearchOpen: boolean = false;
  
  currentFilters: PropertySearchFilter = {};
  currentSort: string = 'newest';
  currentPage: number = 1;
  currentPageSize: number = 12;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAllProperties();
  }

  async loadAllProperties(): Promise<void> {
    try {
      this.isSearching = true;
      this.allProperties = await this.apiService.getProperties().toPromise() || [];
      this.searchResults = [...this.allProperties];
      this.totalResults = this.allProperties.length;
      this.applySorting();
    } catch (error) {
      console.error('Error loading properties:', error);
      this.searchResults = [];
      this.totalResults = 0;
    } finally {
      this.isSearching = false;
    }
  }

  onSearch(query: string): void {
    this.currentSearchQuery = query;
    this.currentPage = 1;
    this.performSearch();
  }

  onFiltersChanged(filters: PropertySearchFilter): void {
    this.currentFilters = filters;
    this.currentPage = 1;
    this.performSearch();
  }

  onAdvancedSearch(filters: any): void {
    this.currentFilters = filters;
    this.currentSearchQuery = filters.keywords || '';
    this.currentPage = 1;
    this.performSearch();
  }

  onSortChanged(sortBy: string): void {
    this.currentSort = sortBy;
    this.applySorting();
  }

  onPageChanged(page: number): void {
    this.currentPage = page;
  }

  onPageSizeChanged(pageSize: number): void {
    this.currentPageSize = pageSize;
    this.currentPage = 1;
  }

  onPropertySelected(property: Property): void {
    this.router.navigate(['/properties', property.id]);
  }

  onFavoriteToggled(property: Property): void {
    // TODO: Implement favorite functionality
    console.log('Favorite toggled for property:', property.id);
  }

  onClearSearch(): void {
    this.currentSearchQuery = '';
    this.currentFilters = {};
    this.currentPage = 1;
    this.searchResults = [...this.allProperties];
    this.totalResults = this.allProperties.length;
    this.applySorting();
  }

  onFilterPanelToggle(expanded: boolean): void {
    this.isFilterPanelExpanded = expanded;
  }

  toggleMobileFilters(): void {
    this.isFilterPanelExpanded = !this.isFilterPanelExpanded;
  }

  openAdvancedSearch(): void {
    this.isAdvancedSearchOpen = true;
  }

  closeAdvancedSearch(): void {
    this.isAdvancedSearchOpen = false;
  }

  private performSearch(): void {
    let results = [...this.allProperties];

    // Apply text search
    if (this.currentSearchQuery) {
      const query = this.currentSearchQuery.toLowerCase();
      results = results.filter(property =>
        property.title.toLowerCase().includes(query) ||
        property.description.toLowerCase().includes(query) ||
        property.location.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query) ||
        (property.zipCode && property.zipCode.toLowerCase().includes(query))
      );
    }

    // Apply filters
    if (this.currentFilters.location) {
      const location = this.currentFilters.location.toLowerCase();
      results = results.filter(property =>
        property.location.toLowerCase().includes(location) ||
        property.city.toLowerCase().includes(location) ||
        (property.zipCode && property.zipCode.toLowerCase().includes(location))
      );
    }

    if (this.currentFilters.minPrice !== undefined) {
      results = results.filter(property => property.price >= this.currentFilters.minPrice!);
    }

    if (this.currentFilters.maxPrice !== undefined) {
      results = results.filter(property => property.price <= this.currentFilters.maxPrice!);
    }

    if (this.currentFilters.type !== undefined) {
      results = results.filter(property => property.type === this.currentFilters.type);
    }

    this.searchResults = results;
    this.totalResults = results.length;
    this.applySorting();
  }

  private applySorting(): void {
    switch (this.currentSort) {
      case 'newest':
        this.searchResults.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
        break;
      case 'oldest':
        this.searchResults.sort((a, b) => new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime());
        break;
      case 'price-low':
        this.searchResults.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        this.searchResults.sort((a, b) => b.price - a.price);
        break;
      case 'size-large':
        this.searchResults.sort((a, b) => b.areaSquareFeet - a.areaSquareFeet);
        break;
      case 'size-small':
        this.searchResults.sort((a, b) => a.areaSquareFeet - b.areaSquareFeet);
        break;
    }
  }
}