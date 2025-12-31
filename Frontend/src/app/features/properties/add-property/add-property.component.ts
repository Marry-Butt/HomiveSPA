import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { NotificationService } from '../../../services/notification.service';
import { PropertyType, ListingType, CreatePropertyRequest } from '../../../models/property.interface';

@Component({
  selector: 'app-add-property',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="add-property-container">
      <div class="add-property-header">
        <h1>Add New Property</h1>
        <p class="subtitle">List your property for sale or rent</p>
      </div>

      <div class="add-property-card">
        <form [formGroup]="propertyForm" (ngSubmit)="onSubmit()" class="property-form">
          <!-- Basic Information -->
          <div class="form-section">
            <h3>Basic Information</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="title">Property Title *</label>
                <input
                  type="text"
                  id="title"
                  formControlName="title"
                  class="form-control"
                  [class.error]="isFieldInvalid('title')"
                  placeholder="e.g., Beautiful 3BR House in Downtown"
                />
                <div class="error-message" *ngIf="isFieldInvalid('title')">
                  <span *ngIf="propertyForm.get('title')?.errors?.['required']">Title is required</span>
                  <span *ngIf="propertyForm.get('title')?.errors?.['minlength']">Title must be at least 10 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label for="listingType">Listing Type *</label>
                <select
                  id="listingType"
                  formControlName="listingType"
                  class="form-control"
                  [class.error]="isFieldInvalid('listingType')"
                >
                  <option value="">Select listing type</option>
                  <option [value]="ListingType.Sale">For Sale</option>
                  <option [value]="ListingType.Rent">For Rent</option>
                </select>
                <div class="error-message" *ngIf="isFieldInvalid('listingType')">
                  Listing type is required
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="description">Description *</label>
              <textarea
                id="description"
                formControlName="description"
                class="form-control textarea"
                [class.error]="isFieldInvalid('description')"
                placeholder="Describe your property in detail..."
                rows="4"
              ></textarea>
              <div class="error-message" *ngIf="isFieldInvalid('description')">
                <span *ngIf="propertyForm.get('description')?.errors?.['required']">Description is required</span>
                <span *ngIf="propertyForm.get('description')?.errors?.['minlength']">Description must be at least 50 characters</span>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="type">Property Type *</label>
                <select
                  id="type"
                  formControlName="type"
                  class="form-control"
                  [class.error]="isFieldInvalid('type')"
                >
                  <option value="">Select property type</option>
                  <option [value]="PropertyType.House">House</option>
                  <option [value]="PropertyType.Apartment">Apartment</option>
                  <option [value]="PropertyType.Villa">Villa</option>
                  <option [value]="PropertyType.Townhouse">Townhouse</option>
                  <option [value]="PropertyType.Commercial">Commercial</option>
                  <option [value]="PropertyType.Plot">Plot/Land</option>
                </select>
                <div class="error-message" *ngIf="isFieldInvalid('type')">
                  Property type is required
                </div>
              </div>

              <div class="form-group">
                <label for="price">Price *</label>
                <div class="price-input">
                  <span class="currency">$</span>
                  <input
                    type="number"
                    id="price"
                    formControlName="price"
                    class="form-control"
                    [class.error]="isFieldInvalid('price')"
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div class="error-message" *ngIf="isFieldInvalid('price')">
                  <span *ngIf="propertyForm.get('price')?.errors?.['required']">Price is required</span>
                  <span *ngIf="propertyForm.get('price')?.errors?.['min']">Price must be greater than 0</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Location Information -->
          <div class="form-section">
            <h3>Location</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="location">Address *</label>
                <input
                  type="text"
                  id="location"
                  formControlName="location"
                  class="form-control"
                  [class.error]="isFieldInvalid('location')"
                  placeholder="Street address"
                />
                <div class="error-message" *ngIf="isFieldInvalid('location')">
                  Address is required
                </div>
              </div>

              <div class="form-group">
                <label for="city">City *</label>
                <input
                  type="text"
                  id="city"
                  formControlName="city"
                  class="form-control"
                  [class.error]="isFieldInvalid('city')"
                  placeholder="City name"
                />
                <div class="error-message" *ngIf="isFieldInvalid('city')">
                  City is required
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="zipCode">ZIP Code</label>
                <input
                  type="text"
                  id="zipCode"
                  formControlName="zipCode"
                  class="form-control"
                  placeholder="ZIP Code"
                />
              </div>

              <div class="form-group">
                <label>
                  <input
                    type="checkbox"
                    formControlName="isFeatured"
                    class="checkbox"
                  />
                  Featured Property
                </label>
                <small class="help-text">Featured properties get more visibility</small>
              </div>
            </div>
          </div>

          <!-- Property Details -->
          <div class="form-section">
            <h3>Property Details</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="bedrooms">Bedrooms *</label>
                <input
                  type="number"
                  id="bedrooms"
                  formControlName="bedrooms"
                  class="form-control"
                  [class.error]="isFieldInvalid('bedrooms')"
                  placeholder="0"
                  min="0"
                />
                <div class="error-message" *ngIf="isFieldInvalid('bedrooms')">
                  <span *ngIf="propertyForm.get('bedrooms')?.errors?.['required']">Bedrooms is required</span>
                  <span *ngIf="propertyForm.get('bedrooms')?.errors?.['min']">Bedrooms cannot be negative</span>
                </div>
              </div>

              <div class="form-group">
                <label for="bathrooms">Bathrooms *</label>
                <input
                  type="number"
                  id="bathrooms"
                  formControlName="bathrooms"
                  class="form-control"
                  [class.error]="isFieldInvalid('bathrooms')"
                  placeholder="0"
                  min="0"
                />
                <div class="error-message" *ngIf="isFieldInvalid('bathrooms')">
                  <span *ngIf="propertyForm.get('bathrooms')?.errors?.['required']">Bathrooms is required</span>
                  <span *ngIf="propertyForm.get('bathrooms')?.errors?.['min']">Bathrooms cannot be negative</span>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="areaSquareFeet">Area (sq ft) *</label>
                <input
                  type="number"
                  id="areaSquareFeet"
                  formControlName="areaSquareFeet"
                  class="form-control"
                  [class.error]="isFieldInvalid('areaSquareFeet')"
                  placeholder="0"
                  min="1"
                />
                <div class="error-message" *ngIf="isFieldInvalid('areaSquareFeet')">
                  <span *ngIf="propertyForm.get('areaSquareFeet')?.errors?.['required']">Area is required</span>
                  <span *ngIf="propertyForm.get('areaSquareFeet')?.errors?.['min']">Area must be at least 1 sq ft</span>
                </div>
              </div>

              <div class="form-group">
                <!-- Placeholder for future map integration -->
                <label>Location Coordinates</label>
                <p class="help-text">Coordinates will be auto-generated from address</p>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button
              type="button"
              class="btn btn-secondary"
              (click)="goBack()"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="propertyForm.invalid || isLoading"
            >
              <span *ngIf="isLoading">Adding Property...</span>
              <span *ngIf="!isLoading">Add Property</span>
            </button>
          </div>

          <div class="error-message" *ngIf="submitError">
            {{ submitError }}
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .add-property-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      min-height: 100vh;
    }

    .add-property-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .add-property-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: #333;
      margin-bottom: 8px;
    }

    .subtitle {
      color: #666;
      font-size: 1.1rem;
    }

    .add-property-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 40px;
    }

    .property-form {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }

    .form-section {
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 30px;
    }

    .form-section:last-of-type {
      border-bottom: none;
      padding-bottom: 0;
    }

    .form-section h3 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #333;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #667eea;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    label {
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
      width: 100%;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
    }

    .form-control.error {
      border-color: #ff6b6b;
    }

    .textarea {
      resize: vertical;
      min-height: 100px;
    }

    .price-input {
      position: relative;
      display: flex;
      align-items: center;
    }

    .currency {
      position: absolute;
      left: 16px;
      color: #666;
      font-weight: 500;
      z-index: 1;
    }

    .price-input .form-control {
      padding-left: 40px;
    }

    .checkbox {
      width: auto;
      margin-right: 8px;
    }

    .help-text {
      color: #666;
      font-size: 0.8rem;
      margin-top: 4px;
    }

    .error-message {
      color: #ff6b6b;
      font-size: 0.85rem;
      margin-top: 4px;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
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
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #333;
      border: 1px solid #e1e5e9;
    }

    .btn-secondary:hover {
      background: #e9ecef;
    }

    @media (max-width: 768px) {
      .add-property-container {
        padding: 16px;
      }

      .add-property-card {
        padding: 24px;
      }

      .add-property-header h1 {
        font-size: 2rem;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }
    }
  `]
})
export class AddPropertyComponent implements OnInit {
  propertyForm: FormGroup;
  isLoading = false;
  submitError = '';
  
  // Expose enums to template
  PropertyType = PropertyType;
  ListingType = ListingType;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.propertyForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(10)]],
      description: ['', [Validators.required, Validators.minLength(50)]],
      price: [0, [Validators.required, Validators.min(1)]],
      location: ['', [Validators.required]],
      city: ['', [Validators.required]],
      zipCode: [''],
      type: ['', [Validators.required]],
      listingType: ['', [Validators.required]],
      bedrooms: [0, [Validators.required, Validators.min(0)]],
      bathrooms: [0, [Validators.required, Validators.min(0)]],
      areaSquareFeet: [0, [Validators.required, Validators.min(1)]],
      isFeatured: [false]
    });
  }

  ngOnInit(): void {
    // Component initialization
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.propertyForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.propertyForm.valid) {
      this.isLoading = true;
      this.submitError = '';

      const propertyData: CreatePropertyRequest = {
        title: this.propertyForm.value.title,
        description: this.propertyForm.value.description,
        price: this.propertyForm.value.price,
        location: this.propertyForm.value.location,
        city: this.propertyForm.value.city,
        zipCode: this.propertyForm.value.zipCode || undefined,
        type: parseInt(this.propertyForm.value.type),
        listingType: parseInt(this.propertyForm.value.listingType),
        bedrooms: this.propertyForm.value.bedrooms,
        bathrooms: this.propertyForm.value.bathrooms,
        areaSquareFeet: this.propertyForm.value.areaSquareFeet,
        latitude: 0, // Will be geocoded later
        longitude: 0, // Will be geocoded later
        isFeatured: this.propertyForm.value.isFeatured
      };

      this.apiService.createProperty(propertyData).subscribe({
        next: (property) => {
          this.notificationService.showSuccess('Property added successfully!');
          this.router.navigate(['/properties', property.id]);
        },
        error: (error) => {
          console.error('Failed to add property:', error);
          this.submitError = error.error?.message || 'Failed to add property. Please try again.';
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.propertyForm.controls).forEach(key => {
        this.propertyForm.get(key)?.markAsTouched();
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/properties']);
  }
}