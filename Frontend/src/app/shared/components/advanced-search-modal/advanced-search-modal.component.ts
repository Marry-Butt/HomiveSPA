import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PropertyType, PropertySearchFilter } from '../../../models/property.interface';

interface AdvancedSearchFilter extends PropertySearchFilter {
  minBedrooms?: number;
  maxBedrooms?: number;
  minBathrooms?: number;
  maxBathrooms?: number;
  minArea?: number;
  maxArea?: number;
  city?: string;
  zipCode?: string;
  keywords?: string;
}

@Component({
  selector: 'app-advanced-search-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" *ngIf="isOpen" (click)="onOverlayClick($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Advanced Search</h2>
          <button class="close-button" (click)="closeModal()">×</button>
        </div>

        <div class="modal-body">
          <form class="search-form" (ngSubmit)="onSubmit()">
            <!-- Location Section -->
            <div class="form-section">
              <h3>Location</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="location">General Location</label>
                  <input
                    id="location"
                    type="text"
                    class="form-input"
                    placeholder="City, State, or ZIP"
                    [(ngModel)]="filters.location"
                    name="location"
                  />
                </div>
                <div class="form-group">
                  <label for="city">City</label>
                  <input
                    id="city"
                    type="text"
                    class="form-input"
                    placeholder="Specific city"
                    [(ngModel)]="filters.city"
                    name="city"
                  />
                </div>
                <div class="form-group">
                  <label for="zipCode">ZIP Code</label>
                  <input
                    id="zipCode"
                    type="text"
                    class="form-input"
                    placeholder="ZIP code"
                    [(ngModel)]="filters.zipCode"
                    name="zipCode"
                  />
                </div>
              </div>
            </div>

            <!-- Property Type Section -->
            <div class="form-section">
              <h3>Property Type</h3>
              <div class="checkbox-grid">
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

            <!-- Price Range Section -->
            <div class="form-section">
              <h3>Price Range</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="minPrice">Minimum Price</label>
                  <input
                    id="minPrice"
                    type="number"
                    class="form-input"
                    placeholder="Min price"
                    [(ngModel)]="filters.minPrice"
                    name="minPrice"
                    min="0"
                    step="1000"
                  />
                </div>
                <div class="form-group">
                  <label for="maxPrice">Maximum Price</label>
                  <input
                    id="maxPrice"
                    type="number"
                    class="form-input"
                    placeholder="Max price"
                    [(ngModel)]="filters.maxPrice"
                    name="maxPrice"
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
              <div class="price-presets">
                <button 
                  type="button"
                  class="preset-button"
                  *ngFor="let preset of pricePresets"
                  (click)="applyPricePreset(preset)"
                >
                  {{ preset.label }}
                </button>
              </div>
            </div>

            <!-- Bedrooms Section -->
            <div class="form-section">
              <h3>Bedrooms</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="minBedrooms">Minimum</label>
                  <select
                    id="minBedrooms"
                    class="form-select"
                    [(ngModel)]="filters.minBedrooms"
                    name="minBedrooms"
                  >
                    <option [ngValue]="undefined">Any</option>
                    <option [ngValue]="1">1+</option>
                    <option [ngValue]="2">2+</option>
                    <option [ngValue]="3">3+</option>
                    <option [ngValue]="4">4+</option>
                    <option [ngValue]="5">5+</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="maxBedrooms">Maximum</label>
                  <select
                    id="maxBedrooms"
                    class="form-select"
                    [(ngModel)]="filters.maxBedrooms"
                    name="maxBedrooms"
                  >
                    <option [ngValue]="undefined">Any</option>
                    <option [ngValue]="1">1</option>
                    <option [ngValue]="2">2</option>
                    <option [ngValue]="3">3</option>
                    <option [ngValue]="4">4</option>
                    <option [ngValue]="5">5</option>
                    <option [ngValue]="6">6+</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Bathrooms Section -->
            <div class="form-section">
              <h3>Bathrooms</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="minBathrooms">Minimum</label>
                  <select
                    id="minBathrooms"
                    class="form-select"
                    [(ngModel)]="filters.minBathrooms"
                    name="minBathrooms"
                  >
                    <option [ngValue]="undefined">Any</option>
                    <option [ngValue]="1">1+</option>
                    <option [ngValue]="2">2+</option>
                    <option [ngValue]="3">3+</option>
                    <option [ngValue]="4">4+</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="maxBathrooms">Maximum</label>
                  <select
                    id="maxBathrooms"
                    class="form-select"
                    [(ngModel)]="filters.maxBathrooms"
                    name="maxBathrooms"
                  >
                    <option [ngValue]="undefined">Any</option>
                    <option [ngValue]="1">1</option>
                    <option [ngValue]="2">2</option>
                    <option [ngValue]="3">3</option>
                    <option [ngValue]="4">4</option>
                    <option [ngValue]="5">5+</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Area Section -->
            <div class="form-section">
              <h3>Area (Square Feet)</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="minArea">Minimum</label>
                  <input
                    id="minArea"
                    type="number"
                    class="form-input"
                    placeholder="Min sq ft"
                    [(ngModel)]="filters.minArea"
                    name="minArea"
                    min="0"
                    step="100"
                  />
                </div>
                <div class="form-group">
                  <label for="maxArea">Maximum</label>
                  <input
                    id="maxArea"
                    type="number"
                    class="form-input"
                    placeholder="Max sq ft"
                    [(ngModel)]="filters.maxArea"
                    name="maxArea"
                    min="0"
                    step="100"
                  />
                </div>
              </div>
            </div>

            <!-- Keywords Section -->
            <div class="form-section">
              <h3>Keywords</h3>
              <div class="form-group">
                <label for="keywords">Search in title and description</label>
                <input
                  id="keywords"
                  type="text"
                  class="form-input"
                  placeholder="e.g., pool, garage, renovated"
                  [(ngModel)]="filters.keywords"
                  name="keywords"
                />
              </div>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button type="button" class="clear-button" (click)="clearFilters()">
            Clear All
          </button>
          <button type="button" class="cancel-button" (click)="closeModal()">
            Cancel
          </button>
          <button type="button" class="search-button" (click)="onSubmit()">
            Search Properties
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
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
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      width: 100%;
      max-width: 800px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #e1e5e9;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .close-button {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #666;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s ease;
    }

    .close-button:hover {
      background: #f8f9fa;
      color: #333;
    }

    .modal-body {
      padding: 24px;
    }

    .form-section {
      margin-bottom: 32px;
    }

    .form-section:last-child {
      margin-bottom: 0;
    }

    .form-section h3 {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 8px;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      margin-bottom: 6px;
      font-weight: 500;
      color: #555;
      font-size: 14px;
    }

    .form-input,
    .form-select {
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.2s ease;
    }

    .form-input:focus,
    .form-select:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
    }

    .checkbox-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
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

    .price-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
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

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 24px;
      border-top: 1px solid #e1e5e9;
      background: #f8f9fa;
    }

    .clear-button,
    .cancel-button,
    .search-button {
      padding: 10px 20px;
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

    .cancel-button {
      background: #6c757d;
      color: white;
    }

    .cancel-button:hover {
      background: #545b62;
    }

    .search-button {
      background: #007bff;
      color: white;
    }

    .search-button:hover {
      background: #0056b3;
    }

    @media (max-width: 768px) {
      .modal-overlay {
        padding: 10px;
      }

      .modal-content {
        max-height: 95vh;
      }

      .modal-header,
      .modal-body,
      .modal-footer {
        padding: 16px;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .checkbox-grid {
        grid-template-columns: 1fr;
      }

      .modal-footer {
        flex-direction: column;
      }

      .modal-footer button {
        width: 100%;
      }
    }
  `]
})
export class AdvancedSearchModalComponent {
  @Input() isOpen: boolean = false;
  @Output() closeRequested = new EventEmitter<void>();
  @Output() searchRequested = new EventEmitter<AdvancedSearchFilter>();

  filters: AdvancedSearchFilter = {};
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

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  closeModal(): void {
    this.closeRequested.emit();
  }

  onTypeChange(type: PropertyType, event: any): void {
    if (event.target.checked) {
      this.selectedTypes.push(type);
    } else {
      this.selectedTypes = this.selectedTypes.filter(t => t !== type);
    }
  }

  applyPricePreset(preset: any): void {
    this.filters.minPrice = preset.min;
    this.filters.maxPrice = preset.max;
  }

  clearFilters(): void {
    this.filters = {};
    this.selectedTypes = [];
  }

  onSubmit(): void {
    const searchFilter: AdvancedSearchFilter = {
      ...this.filters,
      type: this.selectedTypes.length === 1 ? this.selectedTypes[0] : undefined
    };

    this.searchRequested.emit(searchFilter);
    this.closeModal();
  }
}