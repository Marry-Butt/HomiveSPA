import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Property, PropertyType, CreatePropertyRequest, UpdatePropertyRequest } from '../../../models/property.interface';

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="property-form-container">
      <div class="form-header">
        <h1>{{ isEditMode ? 'Edit Property' : 'Add New Property' }}</h1>
        <button class="btn-secondary" (click)="goBack()">← Back to Properties</button>
      </div>

      <form (ngSubmit)="onSubmit()" #propertyForm="ngForm" class="property-form">
        <!-- Basic Information -->
        <div class="form-section">
          <h2>Basic Information</h2>
          
          <div class="form-group">
            <label for="title">Property Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              [(ngModel)]="formData.title"
              required
              class="form-control"
              placeholder="Enter property title"
              [class.error]="titleError"
            />
            <div class="error-message" *ngIf="titleError">{{ titleError }}</div>
          </div>

          <div class="form-group">
            <label for="description">Description *</label>
            <textarea
              id="description"
              name="description"
              [(ngModel)]="formData.description"
              required
              class="form-control"
              rows="4"
              placeholder="Describe your property"
              [class.error]="descriptionError"
            ></textarea>
            <div class="error-message" *ngIf="descriptionError">{{ descriptionError }}</div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="type">Property Type *</label>
              <select
                id="type"
                name="type"
                [(ngModel)]="formData.type"
                required
                class="form-control"
                [class.error]="typeError"
              >
                <option value="">Select property type</option>
                <option [value]="PropertyType.House">House</option>
                <option [value]="PropertyType.Apartment">Apartment</option>
                <option [value]="PropertyType.Plot">Plot</option>
              </select>
              <div class="error-message" *ngIf="typeError">{{ typeError }}</div>
            </div>

            <div class="form-group">
              <label for="price">Price *</label>
              <input
                type="number"
                id="price"
                name="price"
                [(ngModel)]="formData.price"
                required
                min="0"
                step="1000"
                class="form-control"
                placeholder="Enter price"
                [class.error]="priceError"
              />
              <div class="error-message" *ngIf="priceError">{{ priceError }}</div>
            </div>
          </div>
        </div>

        <!-- Location Information -->
        <div class="form-section">
          <h2>Location</h2>
          
          <div class="form-row">
            <div class="form-group">
              <label for="location">Address *</label>
              <input
                type="text"
                id="location"
                name="location"
                [(ngModel)]="formData.location"
                required
                class="form-control"
                placeholder="Enter street address"
                [class.error]="locationError"
              />
              <div class="error-message" *ngIf="locationError">{{ locationError }}</div>
            </div>

            <div class="form-group">
              <label for="city">City *</label>
              <input
                type="text"
                id="city"
                name="city"
                [(ngModel)]="formData.city"
                required
                class="form-control"
                placeholder="Enter city"
                [class.error]="cityError"
              />
              <div class="error-message" *ngIf="cityError">{{ cityError }}</div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="zipCode">ZIP Code</label>
              <input
                type="text"
                id="zipCode"
                name="zipCode"
                [(ngModel)]="formData.zipCode"
                class="form-control"
                placeholder="Enter ZIP code"
              />
            </div>

            <div class="form-group">
              <label for="state">State</label>
              <input
                type="text"
                id="state"
                name="state"
                [(ngModel)]="formData.state"
                class="form-control"
                placeholder="Enter state"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="latitude">Latitude</label>
              <input
                type="number"
                id="latitude"
                name="latitude"
                [(ngModel)]="formData.latitude"
                step="any"
                class="form-control"
                placeholder="Enter latitude"
              />
            </div>

            <div class="form-group">
              <label for="longitude">Longitude</label>
              <input
                type="number"
                id="longitude"
                name="longitude"
                [(ngModel)]="formData.longitude"
                step="any"
                class="form-control"
                placeholder="Enter longitude"
              />
            </div>
          </div>
        </div>

        <!-- Property Details -->
        <div class="form-section">
          <h2>Property Details</h2>
          
          <div class="form-row">
            <div class="form-group">
              <label for="bedrooms">Bedrooms *</label>
              <input
                type="number"
                id="bedrooms"
                name="bedrooms"
                [(ngModel)]="formData.bedrooms"
                required
                min="0"
                class="form-control"
                placeholder="Number of bedrooms"
                [class.error]="bedroomsError"
              />
              <div class="error-message" *ngIf="bedroomsError">{{ bedroomsError }}</div>
            </div>

            <div class="form-group">
              <label for="bathrooms">Bathrooms *</label>
              <input
                type="number"
                id="bathrooms"
                name="bathrooms"
                [(ngModel)]="formData.bathrooms"
                required
                min="0"
                step="0.5"
                class="form-control"
                placeholder="Number of bathrooms"
                [class.error]="bathroomsError"
              />
              <div class="error-message" *ngIf="bathroomsError">{{ bathroomsError }}</div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="areaSquareFeet">Area (sq ft) *</label>
              <input
                type="number"
                id="areaSquareFeet"
                name="areaSquareFeet"
                [(ngModel)]="formData.areaSquareFeet"
                required
                min="0"
                class="form-control"
                placeholder="Area in square feet"
                [class.error]="areaError"
              />
              <div class="error-message" *ngIf="areaError">{{ areaError }}</div>
            </div>

            <div class="form-group">
              <label for="yearBuilt">Year Built</label>
              <input
                type="number"
                id="yearBuilt"
                name="yearBuilt"
                [(ngModel)]="formData.yearBuilt"
                min="1800"
                [max]="currentYear"
                class="form-control"
                placeholder="Year built"
              />
            </div>
          </div>
        </div>

        <!-- Contact Information -->
        <div class="form-section">
          <h2>Contact Information</h2>
          
          <div class="form-row">
            <div class="form-group">
              <label for="ownerName">Contact Name *</label>
              <input
                type="text"
                id="ownerName"
                name="ownerName"
                [(ngModel)]="formData.ownerName"
                required
                class="form-control"
                placeholder="Contact person name"
                [class.error]="ownerNameError"
              />
              <div class="error-message" *ngIf="ownerNameError">{{ ownerNameError }}</div>
            </div>

            <div class="form-group">
              <label for="ownerEmail">Contact Email *</label>
              <input
                type="email"
                id="ownerEmail"
                name="ownerEmail"
                [(ngModel)]="formData.ownerEmail"
                required
                class="form-control"
                placeholder="Contact email"
                [class.error]="ownerEmailError"
              />
              <div class="error-message" *ngIf="ownerEmailError">{{ ownerEmailError }}</div>
            </div>
          </div>

          <div class="form-group">
            <label for="ownerPhone">Contact Phone</label>
            <input
              type="tel"
              id="ownerPhone"
              name="ownerPhone"
              [(ngModel)]="formData.ownerPhone"
              class="form-control"
              placeholder="Contact phone number"
            />
          </div>
        </div>

        <!-- Image Upload -->
        <div class="form-section">
          <h2>Property Images</h2>
          
          <div class="image-upload-area" 
               (dragover)="onDragOver($event)" 
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)"
               [class.drag-over]="isDragOver">
            <div class="upload-content">
              <div class="upload-icon">📷</div>
              <p>Drag and drop images here or click to select</p>
              <input 
                type="file" 
                #fileInput 
                multiple 
                accept="image/*"
                (change)="onFileSelect($event)"
                style="display: none;"
              />
              <button type="button" class="btn-secondary" (click)="fileInput.click()">
                Choose Images
              </button>
            </div>
          </div>

          <div class="uploaded-images" *ngIf="selectedFiles.length > 0">
            <h3>Selected Images ({{ selectedFiles.length }})</h3>
            <div class="image-grid">
              <div *ngFor="let file of selectedFiles; let i = index" class="image-item">
                <img [src]="getImagePreview(file)" [alt]="file.name" />
                <button type="button" class="remove-image" (click)="removeImage(i)">×</button>
                <div class="image-name">{{ file.name }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="goBack()">Cancel</button>
          <button 
            type="submit" 
            class="btn-primary" 
            [disabled]="!propertyForm.valid || isSubmitting"
          >
            {{ isSubmitting ? 'Saving...' : (isEditMode ? 'Update Property' : 'Create Property') }}
          </button>
        </div>

        <!-- Success/Error Messages -->
        <div class="form-message success" *ngIf="successMessage">
          ✅ {{ successMessage }}
        </div>
        <div class="form-message error" *ngIf="errorMessage">
          ❌ {{ errorMessage }}
        </div>
      </form>
    </div>
  `,
  styles: [`
    .property-form-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
      padding-bottom: 16px;
      border-bottom: 2px solid #e1e5e9;
    }

    .form-header h1 {
      margin: 0;
      color: #333;
    }

    .property-form {
      background: white;
      border-radius: 12px;
      padding: 32px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .form-section {
      margin-bottom: 40px;
    }

    .form-section h2 {
      color: #333;
      margin: 0 0 24px 0;
      font-size: 20px;
      font-weight: 600;
      border-bottom: 2px solid #007bff;
      padding-bottom: 8px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #555;
    }

    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.3s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 14px;
      margin-top: 4px;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 100px;
    }

    .image-upload-area {
      border: 2px dashed #ddd;
      border-radius: 12px;
      padding: 40px;
      text-align: center;
      transition: all 0.3s ease;
      cursor: pointer;
    }

    .image-upload-area.drag-over {
      border-color: #007bff;
      background-color: rgba(0, 123, 255, 0.05);
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .upload-icon {
      font-size: 48px;
      opacity: 0.7;
    }

    .upload-content p {
      margin: 0;
      color: #666;
    }

    .uploaded-images {
      margin-top: 24px;
    }

    .uploaded-images h3 {
      margin: 0 0 16px 0;
      color: #333;
    }

    .image-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 16px;
    }

    .image-item {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #e1e5e9;
    }

    .image-item img {
      width: 100%;
      height: 120px;
      object-fit: cover;
    }

    .remove-image {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(220, 53, 69, 0.9);
      color: white;
      border: none;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .image-name {
      padding: 8px;
      font-size: 12px;
      color: #666;
      background: #f8f9fa;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .form-actions {
      display: flex;
      gap: 16px;
      justify-content: flex-end;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e1e5e9;
    }

    .btn-primary,
    .btn-secondary {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      font-size: 16px;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
    }

    .btn-primary:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #666;
      border: 1px solid #e1e5e9;
    }

    .btn-secondary:hover {
      background: #e9ecef;
    }

    .form-message {
      padding: 16px;
      border-radius: 8px;
      margin-top: 20px;
      font-weight: 500;
    }

    .form-message.success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .form-message.error {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .property-form-container {
        padding: 16px;
      }

      .form-header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .form-header h1 {
        font-size: 24px;
        text-align: center;
      }

      .property-form {
        padding: 20px;
        border-radius: 8px;
      }

      .form-section h2 {
        font-size: 18px;
        margin-bottom: 20px;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .form-control {
        font-size: 16px; /* Prevents zoom on iOS */
        padding: 16px; /* Larger touch targets */
        min-height: 48px;
        border-radius: 12px;
      }

      .form-group {
        margin-bottom: 24px;
      }

      .form-group label {
        font-size: 16px;
        margin-bottom: 12px;
      }

      textarea.form-control {
        min-height: 120px;
        resize: none; /* Disable resize on mobile */
      }

      select.form-control {
        -webkit-appearance: none;
        appearance: none;
        background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e");
        background-repeat: no-repeat;
        background-position: right 16px center;
        background-size: 16px;
        padding-right: 48px;
      }

      /* Mobile-optimized image upload */
      .image-upload-area {
        padding: 24px;
        border-radius: 8px;
      }

      .upload-icon {
        font-size: 36px;
      }

      .upload-content p {
        font-size: 14px;
      }

      .image-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      .image-item img {
        height: 100px;
      }

      .remove-image {
        width: 28px;
        height: 28px;
        font-size: 18px;
      }

      .form-actions {
        flex-direction: column;
        gap: 12px;
      }

      .btn-primary,
      .btn-secondary {
        padding: 16px 24px;
        font-size: 16px;
        min-height: 56px;
        border-radius: 12px;
      }

      /* Improve focus states on mobile */
      .form-control:focus {
        border-width: 3px;
        transform: scale(1.01);
        transition: all 0.2s ease;
      }

      /* Better error message visibility on mobile */
      .error-message {
        font-size: 15px;
        margin-top: 8px;
        padding: 8px;
        background: rgba(220, 53, 69, 0.1);
        border-radius: 6px;
      }

      /* Optimize form messages for mobile */
      .form-message {
        font-size: 16px;
        padding: 20px;
        border-radius: 12px;
      }
    }

    @media (max-width: 480px) {
      .property-form-container {
        padding: 12px;
      }

      .property-form {
        padding: 16px;
      }

      .form-section {
        margin-bottom: 32px;
      }

      .form-control {
        padding: 18px 16px;
      }

      .image-grid {
        grid-template-columns: 1fr;
      }

      .btn-primary,
      .btn-secondary {
        width: 100%;
        padding: 18px;
        font-size: 18px;
        font-weight: 600;
      }
    }
  `]
})
export class PropertyFormComponent implements OnInit {
  PropertyType = PropertyType;
  
  isEditMode = false;
  propertyId?: number;
  currentYear = new Date().getFullYear();
  
  formData: any = {
    title: '',
    description: '',
    type: '',
    price: null,
    location: '',
    city: '',
    zipCode: '',
    state: '',
    latitude: null,
    longitude: null,
    bedrooms: null,
    bathrooms: null,
    areaSquareFeet: null,
    yearBuilt: null,
    ownerName: '',
    ownerEmail: '',
    ownerPhone: ''
  };

  selectedFiles: File[] = [];
  isDragOver = false;
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  // Validation errors
  titleError = '';
  descriptionError = '';
  typeError = '';
  priceError = '';
  locationError = '';
  cityError = '';
  bedroomsError = '';
  bathroomsError = '';
  areaError = '';
  ownerNameError = '';
  ownerEmailError = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.propertyId = +params['id'];
        this.isEditMode = true;
        this.loadProperty();
      }
    });
  }

  loadProperty(): void {
    if (this.propertyId) {
      this.apiService.getProperty(this.propertyId).subscribe({
        next: (property) => {
          this.formData = { ...property };
        },
        error: (error) => {
          console.error('Error loading property:', error);
          this.errorMessage = 'Failed to load property data';
        }
      });
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files) {
      this.handleFiles(files);
    }
  }

  onFileSelect(event: any): void {
    const files = event.target.files;
    if (files) {
      this.handleFiles(files);
    }
  }

  handleFiles(files: FileList): void {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith('image/')) {
        this.selectedFiles.push(file);
      }
    }
  }

  getImagePreview(file: File): string {
    return URL.createObjectURL(file);
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
  }

  validateForm(): boolean {
    this.clearErrors();
    let isValid = true;

    if (!this.formData.title.trim()) {
      this.titleError = 'Title is required';
      isValid = false;
    }

    if (!this.formData.description.trim()) {
      this.descriptionError = 'Description is required';
      isValid = false;
    }

    if (!this.formData.type) {
      this.typeError = 'Property type is required';
      isValid = false;
    }

    if (!this.formData.price || this.formData.price <= 0) {
      this.priceError = 'Valid price is required';
      isValid = false;
    }

    if (!this.formData.location.trim()) {
      this.locationError = 'Address is required';
      isValid = false;
    }

    if (!this.formData.city.trim()) {
      this.cityError = 'City is required';
      isValid = false;
    }

    if (!this.formData.bedrooms || this.formData.bedrooms < 0) {
      this.bedroomsError = 'Valid number of bedrooms is required';
      isValid = false;
    }

    if (!this.formData.bathrooms || this.formData.bathrooms < 0) {
      this.bathroomsError = 'Valid number of bathrooms is required';
      isValid = false;
    }

    if (!this.formData.areaSquareFeet || this.formData.areaSquareFeet <= 0) {
      this.areaError = 'Valid area is required';
      isValid = false;
    }

    if (!this.formData.ownerName.trim()) {
      this.ownerNameError = 'Contact name is required';
      isValid = false;
    }

    if (!this.formData.ownerEmail.trim()) {
      this.ownerEmailError = 'Contact email is required';
      isValid = false;
    }

    return isValid;
  }

  clearErrors(): void {
    this.titleError = '';
    this.descriptionError = '';
    this.typeError = '';
    this.priceError = '';
    this.locationError = '';
    this.cityError = '';
    this.bedroomsError = '';
    this.bathroomsError = '';
    this.areaError = '';
    this.ownerNameError = '';
    this.ownerEmailError = '';
    this.errorMessage = '';
  }

  onSubmit(): void {
    if (!this.validateForm()) {
      return;
    }

    this.isSubmitting = true;
    this.clearErrors();

    if (this.isEditMode) {
      this.updateProperty();
    } else {
      this.createProperty();
    }
  }

  createProperty(): void {
    const currentUser = this.authService.currentUser;
    if (!currentUser) {
      this.errorMessage = 'You must be logged in to create a property';
      this.isSubmitting = false;
      return;
    }

    const propertyData: CreatePropertyRequest = {
      ...this.formData,
      ownerId: currentUser.id
    };

    this.apiService.createProperty(propertyData).subscribe({
      next: (property) => {
        this.successMessage = 'Property created successfully!';
        this.isSubmitting = false;
        
        // Upload images if any
        if (this.selectedFiles.length > 0) {
          this.uploadImages(property.id);
        } else {
          setTimeout(() => this.goBack(), 2000);
        }
      },
      error: (error) => {
        console.error('Error creating property:', error);
        this.errorMessage = 'Failed to create property. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  updateProperty(): void {
    if (!this.propertyId) return;

    const propertyData: UpdatePropertyRequest = { ...this.formData };

    this.apiService.updateProperty(this.propertyId, propertyData).subscribe({
      next: (property) => {
        this.successMessage = 'Property updated successfully!';
        this.isSubmitting = false;
        
        // Upload images if any
        if (this.selectedFiles.length > 0) {
          this.uploadImages(property.id);
        } else {
          setTimeout(() => this.goBack(), 2000);
        }
      },
      error: (error) => {
        console.error('Error updating property:', error);
        this.errorMessage = 'Failed to update property. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  uploadImages(propertyId: number): void {
    let uploadedCount = 0;
    const totalFiles = this.selectedFiles.length;

    this.selectedFiles.forEach(file => {
      this.apiService.uploadPropertyImage(propertyId, file).subscribe({
        next: () => {
          uploadedCount++;
          if (uploadedCount === totalFiles) {
            setTimeout(() => this.goBack(), 2000);
          }
        },
        error: (error) => {
          console.error('Error uploading image:', error);
          uploadedCount++;
          if (uploadedCount === totalFiles) {
            setTimeout(() => this.goBack(), 2000);
          }
        }
      });
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard/property-management']);
  }
}