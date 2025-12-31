import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropertyType, PropertySearchFilter } from '../../../models/property.interface';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-panel" [class.expanded]="isExpanded">
      <div class="filter-header">
        <h3>Filters</h3>
        <button 
          class="toggle-button"
          (click)="togglePanel()"
          [attr.aria-expanded]="isExpanded"
        >
          <span class="toggle-icon" [class.rotated]="isExpanded">▼</span>
        </button>
      </div>

      <div class="filter-content" [class.show]="isExpanded">
        <!-- Property Type Filter -->
        <div class="filter-group">
          <label class="filter-label">Property Type</label>
          <div class="checkbox-group">
            <label class="checkbox-item" *ngFor="let type of propertyTypes">
              <input
                type="checkbox"
                [value]="type.value"
                [checked]="selectedTypes.includes(type.value)"
                (change)="onTypeChange(type.value, $event)"
              />
              <span class="checkmark"></span>
              {{ type.label }}
            </label>
          </div>
        </div>

        <!-- Price Range Filter -->
        <div class="filter-group">
          <label class="filter-label">Price Range</label>
          <div class="price-inputs">
            <div class="price-input-group">
              <label for="minPrice">Min Price</label>
              <input
                id="minPrice"
                type="number"
                class="price-input"
                placeholder="Min"
                [(ngModel)]="filters.minPrice"
                (input)="onFilterChange()"
                min="0"
                step="1000"
              />
            </div>
            <div class="price-separator">-</div>
            <div class="price-input-group">
              <label for="maxPrice">Max Price</label>
              <input
                id="maxPrice"
                type="number"
                class="price-input"
                placeholder="Max"
                [(ngModel)]="filters.maxPrice"
                (input)="onFilterChange()"
                min="0"
                step="1000"
              />
            </div>
          </div>
          <div class="price-presets">
            <button 
              class="preset-button"
              *ngFor="let preset of pricePresets"
              (click)="applyPricePreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
        </div>

        <!-- Bedrooms Filter -->
        <div class="filter-group">
          <label class="filter-label">Bedrooms</label>
          <div class="number-selector">
            <button 
              class="number-button"
              *ngFor="let num of bedroomOptions"
              [class.active]="filters.minBedrooms === num.value"
              (click)="setMinBedrooms(num.value)"
            >
              {{ num.label }}
            </button>
          </div>
        </div>

        <!-- Bathrooms Filter -->
        <div class="filter-group">
          <label class="filter-label">Bathrooms</label>
          <div class="number-selector">
            <button 
              class="number-button"
              *ngFor="let num of bathroomOptions"
              [class.active]="filters.minBathrooms === num.value"
              (click)="setMinBathrooms(num.value)"
            >
              {{ num.label }}
            </button>
          </div>
        </div>

        <!-- Area Filter -->
        <div class="filter-group">
          <label class="filter-label">Minimum Area (sq ft)</label>
          <input
            type="number"
            class="area-input"
            placeholder="Min area"
            [(ngModel)]="filters.minArea"
            (input)="onFilterChange()"
            min="0"
            step="100"
          />
        </div>

        <!-- Filter Actions -->
        <div class="filter-actions">
          <button class="clear-button" (click)="clearFilters()">
            Clear All
          </button>
          <button class="apply-button" (click)="applyFilters()">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filter-panel {
      background: white;
      border: 1px solid #e1e5e9;
      border-radius: 8px;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: #f8f9fa;
      border-bottom: 1px solid #e1e5e9;
      cursor: pointer;
    }

    .filter-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .toggle-button {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: background-color 0.2s ease;
    }

    .toggle-button:hover {
      background: rgba(0, 0, 0, 0.1);
    }

    .toggle-icon {
      display: inline-block;
      transition: transform 0.3s ease;
      font-size: 12px;
    }

    .toggle-icon.rotated {
      transform: rotate(180deg);
    }

    .filter-content {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease;
    }

    .filter-content.show {
      max-height: 1000px;
      padding: 20px;
    }

    .filter-group {
      margin-bottom: 24px;
    }

    .filter-group:last-of-type {
      margin-bottom: 0;
    }

    .filter-label {
      display: block;
      font-weight: 600;
      margin-bottom: 12px;
      color: #333;
      font-size: 14px;
    }

    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      cursor: pointer;
      font-size: 14px;
      color: #555;
    }

    .checkbox-item input[type="checkbox"] {
      display: none;
    }

    .checkmark {
      width: 18px;
      height: 18px;
      border: 2px solid #ddd;
      border-radius: 3px;
      margin-right: 10px;
      position: relative;
      transition: all 0.2s ease;
    }

    .checkbox-item input[type="checkbox"]:checked + .checkmark {
      background: #007bff;
      border-color: #007bff;
    }

    .checkbox-item input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      position: absolute;
      top: -2px;
      left: 2px;
      color: white;
      font-size: 12px;
      font-weight: bold;
    }

    .price-inputs {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .price-input-group {
      flex: 1;
    }

    .price-input-group label {
      display: block;
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }

    .price-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }

    .price-input:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
    }

    .price-separator {
      color: #666;
      font-weight: 500;
      margin-top: 20px;
    }

    .price-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .preset-button {
      padding: 6px 12px;
      background: #f8f9fa;
      border: 1px solid #ddd;
      border-radius: 20px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .preset-button:hover {
      background: #e9ecef;
      border-color: #adb5bd;
    }

    .number-selector {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .number-button {
      padding: 8px 16px;
      background: #f8f9fa;
      border: 1px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
      min-width: 50px;
    }

    .number-button:hover {
      background: #e9ecef;
      border-color: #adb5bd;
    }

    .number-button.active {
      background: #007bff;
      border-color: #007bff;
      color: white;
    }

    .area-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }

    .area-input:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
    }

    .filter-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #e1e5e9;
    }

    .clear-button, .apply-button {
      flex: 1;
      padding: 10px 16px;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .clear-button {
      background: #f8f9fa;
      color: #666;
      border: 1px solid #ddd;
    }

    .clear-button:hover {
      background: #e9ecef;
      border-color: #adb5bd;
    }

    .apply-button {
      background: #007bff;
      color: white;
    }

    .apply-button:hover {
      background: #0056b3;
    }

    @media (max-width: 768px) {
      .filter-content.show {
        padding: 16px;
      }

      .price-inputs {
        flex-direction: column;
        align-items: stretch;
      }

      .price-separator {
        text-align: center;
        margin: 8px 0;
      }

      .number-selector {
        justify-content: center;
      }

      .filter-actions {
        flex-direction: column;
      }
    }
  `]
})
export class FilterPanelComponent {
  @Input() isExpanded: boolean = false;
  @Output() filtersChanged = new EventEmitter<PropertySearchFilter>();
  @Output() toggleExpanded = new EventEmitter<boolean>();

  filters: PropertySearchFilter & {
    minBedrooms?: number;
    minBathrooms?: number;
    minArea?: number;
  } = {};

  selectedTypes: PropertyType[] = [];

  propertyTypes = [
    { value: PropertyType.House, label: 'House' },
    { value: PropertyType.Apartment, label: 'Apartment' },
    { value: PropertyType.Plot, label: 'Plot' }
  ];

  pricePresets = [
    { label: 'Under $200K', min: 0, max: 200000 },
    { label: '$200K - $400K', min: 200000, max: 400000 },
    { label: '$400K - $600K', min: 400000, max: 600000 },
    { label: '$600K - $800K', min: 600000, max: 800000 },
    { label: 'Over $800K', min: 800000, max: undefined }
  ];

  bedroomOptions = [
    { value: undefined, label: 'Any' },
    { value: 1, label: '1+' },
    { value: 2, label: '2+' },
    { value: 3, label: '3+' },
    { value: 4, label: '4+' },
    { value: 5, label: '5+' }
  ];

  bathroomOptions = [
    { value: undefined, label: 'Any' },
    { value: 1, label: '1+' },
    { value: 2, label: '2+' },
    { value: 3, label: '3+' },
    { value: 4, label: '4+' }
  ];

  togglePanel(): void {
    this.isExpanded = !this.isExpanded;
    this.toggleExpanded.emit(this.isExpanded);
  }

  onTypeChange(type: PropertyType, event: any): void {
    if (event.target.checked) {
      this.selectedTypes.push(type);
    } else {
      this.selectedTypes = this.selectedTypes.filter(t => t !== type);
    }
    this.onFilterChange();
  }

  onFilterChange(): void {
    // Emit filters change for real-time filtering (optional)
    this.emitFilters();
  }

  applyPricePreset(preset: any): void {
    this.filters.minPrice = preset.min;
    this.filters.maxPrice = preset.max;
    this.onFilterChange();
  }

  setMinBedrooms(value: number | undefined): void {
    this.filters.minBedrooms = value;
    this.onFilterChange();
  }

  setMinBathrooms(value: number | undefined): void {
    this.filters.minBathrooms = value;
    this.onFilterChange();
  }

  clearFilters(): void {
    this.filters = {};
    this.selectedTypes = [];
    this.emitFilters();
  }

  applyFilters(): void {
    this.emitFilters();
  }

  private emitFilters(): void {
    const searchFilter: PropertySearchFilter = {
      location: this.filters.location,
      minPrice: this.filters.minPrice,
      maxPrice: this.filters.maxPrice,
      type: this.selectedTypes.length === 1 ? this.selectedTypes[0] : undefined
    };

    this.filtersChanged.emit(searchFilter);
  }
}