import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Property } from '../../../models/property.interface';
import { PropertyCardComponent } from '../property-card/property-card.component';

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [CommonModule, FormsModule, PropertyCardComponent],
  template: `
    <div class="search-results">
      <!-- Results Header -->
      <div class="results-header">
        <div class="results-info">
          <h2 class="results-title">
            {{ isSearching ? 'Searching...' : getResultsTitle() }}
          </h2>
          <p class="results-count" *ngIf="!isSearching">
            {{ totalResults }} {{ totalResults === 1 ? 'property' : 'properties' }} found
            <span *ngIf="searchQuery" class="search-query">for "{{ searchQuery }}"</span>
          </p>
        </div>

        <!-- View Toggle -->
        <div class="view-controls" *ngIf="!isSearching && properties.length > 0">
          <button 
            class="view-button"
            [class.active]="viewMode === 'grid'"
            (click)="setViewMode('grid')"
            title="Grid View"
          >
            <span class="view-icon">⊞</span>
          </button>
          <button 
            class="view-button"
            [class.active]="viewMode === 'list'"
            (click)="setViewMode('list')"
            title="List View"
          >
            <span class="view-icon">☰</span>
          </button>
        </div>

        <!-- Sort Controls -->
        <div class="sort-controls" *ngIf="!isSearching && properties.length > 0">
          <label for="sortBy">Sort by:</label>
          <select 
            id="sortBy"
            class="sort-select"
            [(ngModel)]="sortBy"
            (change)="onSortChange()"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="size-large">Size: Largest First</option>
            <option value="size-small">Size: Smallest First</option>
          </select>
        </div>
      </div>

      <!-- Loading State -->
      <div class="loading-state" *ngIf="isSearching">
        <div class="loading-spinner"></div>
        <p>Searching for properties...</p>
      </div>

      <!-- No Results -->
      <div class="no-results" *ngIf="!isSearching && properties.length === 0">
        <div class="no-results-icon">🏠</div>
        <h3>No properties found</h3>
        <p *ngIf="searchQuery">
          We couldn't find any properties matching your search for "{{ searchQuery }}".
        </p>
        <p *ngIf="!searchQuery">
          Try adjusting your filters or search criteria.
        </p>
        <button class="clear-search-button" (click)="clearSearch()">
          Clear Search & Filters
        </button>
      </div>

      <!-- Results Grid/List -->
      <div 
        class="results-container"
        [class.grid-view]="viewMode === 'grid'"
        [class.list-view]="viewMode === 'list'"
        *ngIf="!isSearching && properties.length > 0"
      >
        <app-property-card
          *ngFor="let property of paginatedProperties; trackBy: trackByProperty"
          [property]="property"
          [viewMode]="viewMode"
          (propertyClick)="onPropertyClick($event)"
          (favoriteToggle)="onFavoriteToggle($event)"
        ></app-property-card>
      </div>

      <!-- Pagination -->
      <div class="pagination" *ngIf="!isSearching && totalPages > 1">
        <button 
          class="page-button prev"
          [disabled]="currentPage === 1"
          (click)="goToPage(currentPage - 1)"
        >
          ← Previous
        </button>

        <div class="page-numbers">
          <button 
            class="page-number"
            *ngFor="let page of getVisiblePages()"
            [class.active]="page === currentPage"
            [class.ellipsis]="page === '...'"
            [disabled]="page === '...'"
            (click)="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>

        <button 
          class="page-button next"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(currentPage + 1)"
        >
          Next →
        </button>
      </div>

      <!-- Results Per Page -->
      <div class="results-per-page" *ngIf="!isSearching && properties.length > 0">
        <label for="pageSize">Results per page:</label>
        <select 
          id="pageSize"
          class="page-size-select"
          [(ngModel)]="pageSize"
          (change)="onPageSizeChange()"
        >
          <option value="12">12</option>
          <option value="24">24</option>
          <option value="48">48</option>
        </select>
      </div>
    </div>
  `,
  styles: [`
    .search-results {
      width: 100%;
    }

    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      gap: 20px;
      flex-wrap: wrap;
    }

    .results-info {
      flex: 1;
      min-width: 200px;
    }

    .results-title {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .results-count {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .search-query {
      font-weight: 500;
      color: #007bff;
    }

    .view-controls {
      display: flex;
      gap: 4px;
      border: 1px solid #ddd;
      border-radius: 4px;
      overflow: hidden;
    }

    .view-button {
      padding: 8px 12px;
      background: white;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 16px;
    }

    .view-button:hover {
      background: #f8f9fa;
    }

    .view-button.active {
      background: #007bff;
      color: white;
    }

    .sort-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .sort-controls label {
      font-size: 14px;
      color: #666;
      white-space: nowrap;
    }

    .sort-select {
      padding: 6px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      background: white;
    }

    .loading-state {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #007bff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 16px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .no-results {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .no-results-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .no-results h3 {
      margin: 0 0 12px 0;
      color: #333;
    }

    .no-results p {
      margin: 0 0 24px 0;
      max-width: 400px;
      margin-left: auto;
      margin-right: auto;
    }

    .clear-search-button {
      padding: 10px 20px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.2s ease;
    }

    .clear-search-button:hover {
      background: #0056b3;
    }

    .results-container {
      margin-bottom: 32px;
    }

    .results-container.grid-view {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .results-container.list-view {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      margin-bottom: 24px;
    }

    .page-button {
      padding: 8px 16px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
    }

    .page-button:hover:not(:disabled) {
      background: #f8f9fa;
      border-color: #adb5bd;
    }

    .page-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-numbers {
      display: flex;
      gap: 4px;
    }

    .page-number {
      padding: 8px 12px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      min-width: 40px;
      text-align: center;
      transition: all 0.2s ease;
    }

    .page-number:hover:not(:disabled):not(.ellipsis) {
      background: #f8f9fa;
      border-color: #adb5bd;
    }

    .page-number.active {
      background: #007bff;
      border-color: #007bff;
      color: white;
    }

    .page-number.ellipsis {
      cursor: default;
      border: none;
      background: transparent;
    }

    .results-per-page {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      padding-top: 20px;
      border-top: 1px solid #e1e5e9;
    }

    .results-per-page label {
      font-size: 14px;
      color: #666;
    }

    .page-size-select {
      padding: 4px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      background: white;
    }

    @media (max-width: 768px) {
      .results-header {
        flex-direction: column;
        align-items: stretch;
      }

      .view-controls,
      .sort-controls {
        justify-content: center;
      }

      .results-container.grid-view {
        grid-template-columns: 1fr;
      }

      .pagination {
        flex-wrap: wrap;
      }

      .page-numbers {
        order: -1;
        width: 100%;
        justify-content: center;
        margin-bottom: 12px;
      }
    }
  `]
})
export class SearchResultsComponent {
  @Input() properties: Property[] = [];
  @Input() isSearching: boolean = false;
  @Input() searchQuery: string = '';
  @Input() totalResults: number = 0;
  @Output() propertySelected = new EventEmitter<Property>();
  @Output() favoriteToggled = new EventEmitter<Property>();
  @Output() clearSearchRequested = new EventEmitter<void>();
  @Output() sortChanged = new EventEmitter<string>();
  @Output() pageChanged = new EventEmitter<number>();
  @Output() pageSizeChanged = new EventEmitter<number>();

  viewMode: 'grid' | 'list' = 'grid';
  sortBy: string = 'newest';
  currentPage: number = 1;
  pageSize: number = 12;
  totalPages: number = 1;

  ngOnInit(): void {
    this.updatePagination();
  }

  ngOnChanges(): void {
    this.updatePagination();
  }

  get paginatedProperties(): Property[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.properties.slice(startIndex, endIndex);
  }

  getResultsTitle(): string {
    if (this.searchQuery) {
      return `Search Results`;
    }
    return 'All Properties';
  }

  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }

  onSortChange(): void {
    this.sortChanged.emit(this.sortBy);
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.updatePagination();
    this.pageSizeChanged.emit(this.pageSize);
  }

  goToPage(page: number | string): void {
    if (typeof page === 'number' && page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.pageChanged.emit(page);
    }
  }

  getVisiblePages(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisible = 7;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (this.currentPage > 4) {
        pages.push('...');
      }
      
      const start = Math.max(2, this.currentPage - 1);
      const end = Math.min(this.totalPages - 1, this.currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== this.totalPages) {
          pages.push(i);
        }
      }
      
      if (this.currentPage < this.totalPages - 3) {
        pages.push('...');
      }
      
      if (this.totalPages > 1) {
        pages.push(this.totalPages);
      }
    }
    
    return pages;
  }

  onPropertyClick(property: Property): void {
    this.propertySelected.emit(property);
  }

  onFavoriteToggle(property: Property): void {
    this.favoriteToggled.emit(property);
  }

  clearSearch(): void {
    this.clearSearchRequested.emit();
  }

  trackByProperty(index: number, property: Property): number {
    return property.id;
  }

  private updatePagination(): void {
    this.totalPages = Math.ceil(this.properties.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = Math.max(1, this.totalPages);
    }
  }
}