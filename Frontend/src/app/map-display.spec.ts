import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, Input } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import * as fc from 'fast-check';
import { Property, PropertyType, ListingType } from './models/property.interface';

// Test component that simulates property detail with map display
@Component({
  selector: 'app-test-property-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="property-detail-container" data-testid="property-detail">
      <div class="property-info">
        <h1>{{ property.title }}</h1>
        <p>{{ property.description }}</p>
        <div class="property-location">
          <span>{{ property.location }}, {{ property.city }}</span>
        </div>
      </div>
      
      <!-- Map display section - only shown when property has valid coordinates -->
      <div class="map-section" *ngIf="hasValidCoordinates()" data-testid="map-section">
        <h3>Location Map</h3>
        <div class="map-container" data-testid="map-container">
          <!-- Simulated Google Maps container -->
          <div class="google-map" 
               [attr.data-lat]="property.latitude" 
               [attr.data-lng]="property.longitude"
               data-testid="google-map">
            <div class="map-marker" data-testid="map-marker">
              <span>Property Location</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- No map message when coordinates are invalid -->
      <div class="no-map-message" *ngIf="!hasValidCoordinates()" data-testid="no-map-message">
        <p>Map not available for this property</p>
      </div>
    </div>
  `,
  styles: [`
    .property-detail-container {
      padding: 20px;
    }
    
    .map-section {
      margin-top: 20px;
      border: 1px solid #ddd;
      padding: 15px;
      border-radius: 8px;
    }
    
    .map-container {
      width: 100%;
      height: 300px;
      position: relative;
    }
    
    .google-map {
      width: 100%;
      height: 100%;
      background-color: #f0f0f0;
      border: 1px solid #ccc;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .map-marker {
      background-color: #ff4444;
      color: white;
      padding: 5px 10px;
      border-radius: 4px;
      font-size: 12px;
    }
    
    .no-map-message {
      margin-top: 20px;
      padding: 15px;
      background-color: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 4px;
      text-align: center;
      color: #666;
    }
  `]
})
export class TestPropertyMapComponent {
  @Input() property!: Property;

  hasValidCoordinates(): boolean {
    return this.property && 
           typeof this.property.latitude === 'number' && 
           typeof this.property.longitude === 'number' &&
           !isNaN(this.property.latitude) && 
           !isNaN(this.property.longitude) &&
           this.property.latitude >= -90 && 
           this.property.latitude <= 90 &&
           this.property.longitude >= -180 && 
           this.property.longitude <= 180;
  }
}

describe('Map Display Property Tests', () => {
  let component: TestPropertyMapComponent;
  let fixture: ComponentFixture<TestPropertyMapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestPropertyMapComponent, CommonModule]
    }).compileComponents();
  });

  function createFreshComponent(): { component: TestPropertyMapComponent, fixture: ComponentFixture<TestPropertyMapComponent> } {
    const fixture = TestBed.createComponent(TestPropertyMapComponent);
    const component = fixture.componentInstance;
    return { component, fixture };
  }

  // Generator for properties with valid coordinates
  const propertyWithValidCoordinatesGenerator = fc.record({
    id: fc.integer({ min: 1, max: 10000 }),
    title: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length > 0),
    description: fc.string({ minLength: 10, maxLength: 500 }).filter(s => s.trim().length > 0),
    price: fc.integer({ min: 50000, max: 5000000 }),
    location: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
    city: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 0),
    zipCode: fc.option(fc.string({ minLength: 5, maxLength: 10 }), { nil: undefined }),
    type: fc.constantFrom(PropertyType.House, PropertyType.Apartment, PropertyType.Plot),
    listingType: fc.constantFrom(ListingType.Sale, ListingType.Rent, ListingType.Buy),
    bedrooms: fc.integer({ min: 0, max: 10 }),
    bathrooms: fc.integer({ min: 1, max: 8 }),
    areaSquareFeet: fc.integer({ min: 300, max: 10000 }),
    // Valid latitude: -90 to 90
    latitude: fc.float({ min: -90, max: 90 }),
    // Valid longitude: -180 to 180  
    longitude: fc.float({ min: -180, max: 180 }),
    createdDate: fc.date().map(d => d.toISOString()),
    updatedDate: fc.date().map(d => d.toISOString()),
    userId: fc.integer({ min: 1, max: 1000 }),
    ownerName: fc.string({ minLength: 2, maxLength: 100 }).filter(s => s.trim().length > 0),
    ownerEmail: fc.emailAddress(),
    ownerPhone: fc.option(fc.string({ minLength: 10, maxLength: 15 }).filter(s => /^[\d\-\(\)\+\s]+$/.test(s)), { nil: undefined }),
    isActive: fc.boolean(),
    isFeatured: fc.boolean(),
    images: fc.array(fc.record({
      id: fc.integer({ min: 1, max: 10000 }),
      fileName: fc.string({ minLength: 5, maxLength: 50 }),
      filePath: fc.string({ minLength: 10, maxLength: 100 }),
      displayOrder: fc.integer({ min: 0, max: 10 })
    }), { minLength: 0, maxLength: 10 })
  });

  // Generator for properties with invalid coordinates
  const propertyWithInvalidCoordinatesGenerator = fc.record({
    id: fc.integer({ min: 1, max: 10000 }),
    title: fc.string({ minLength: 5, maxLength: 100 }).filter(s => s.trim().length > 0),
    description: fc.string({ minLength: 10, maxLength: 500 }).filter(s => s.trim().length > 0),
    price: fc.integer({ min: 50000, max: 5000000 }),
    location: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
    city: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 0),
    zipCode: fc.option(fc.string({ minLength: 5, maxLength: 10 }), { nil: undefined }),
    type: fc.constantFrom(PropertyType.House, PropertyType.Apartment, PropertyType.Plot),
    listingType: fc.constantFrom(ListingType.Sale, ListingType.Rent, ListingType.Buy),
    bedrooms: fc.integer({ min: 0, max: 10 }),
    bathrooms: fc.integer({ min: 1, max: 8 }),
    areaSquareFeet: fc.integer({ min: 300, max: 10000 }),
    // Invalid coordinates: outside valid ranges or NaN
    latitude: fc.oneof(
      fc.float({ min: -1000, max: -91 }), // Below valid range
      fc.float({ min: 91, max: 1000 }),   // Above valid range
      fc.constant(NaN),                   // NaN values
      fc.constant(undefined as any)       // Undefined values
    ),
    longitude: fc.oneof(
      fc.float({ min: -1000, max: -181 }), // Below valid range
      fc.float({ min: 181, max: 1000 }),   // Above valid range
      fc.constant(NaN),                    // NaN values
      fc.constant(undefined as any)        // Undefined values
    ),
    createdDate: fc.date().map(d => d.toISOString()),
    updatedDate: fc.date().map(d => d.toISOString()),
    userId: fc.integer({ min: 1, max: 1000 }),
    ownerName: fc.string({ minLength: 2, maxLength: 100 }).filter(s => s.trim().length > 0),
    ownerEmail: fc.emailAddress(),
    ownerPhone: fc.option(fc.string({ minLength: 10, maxLength: 15 }).filter(s => /^[\d\-\(\)\+\s]+$/.test(s)), { nil: undefined }),
    isActive: fc.boolean(),
    isFeatured: fc.boolean(),
    images: fc.array(fc.record({
      id: fc.integer({ min: 1, max: 10000 }),
      fileName: fc.string({ minLength: 5, maxLength: 50 }),
      filePath: fc.string({ minLength: 10, maxLength: 100 }),
      displayOrder: fc.integer({ min: 0, max: 10 })
    }), { minLength: 0, maxLength: 10 })
  });

  // **Feature: real-estate-listing-website, Property 3: Properties with coordinates display maps**
  it('should display Google Maps interface when property has valid coordinates', () => {
    fc.assert(fc.property(
      propertyWithValidCoordinatesGenerator,
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        // Property: Map section should be present for properties with valid coordinates
        const mapSection = fixture.debugElement.query(By.css('[data-testid="map-section"]'));
        expect(mapSection).toBeTruthy();

        // Property: Map container should be present
        const mapContainer = fixture.debugElement.query(By.css('[data-testid="map-container"]'));
        expect(mapContainer).toBeTruthy();

        // Property: Google Maps element should be present with coordinate attributes
        const googleMap = fixture.debugElement.query(By.css('[data-testid="google-map"]'));
        expect(googleMap).toBeTruthy();
        
        // Verify coordinates are properly set as attributes
        const latAttribute = googleMap.nativeElement.getAttribute('data-lat');
        const lngAttribute = googleMap.nativeElement.getAttribute('data-lng');
        
        expect(latAttribute).toBe(property.latitude.toString());
        expect(lngAttribute).toBe(property.longitude.toString());

        // Property: Map marker should be present
        const mapMarker = fixture.debugElement.query(By.css('[data-testid="map-marker"]'));
        expect(mapMarker).toBeTruthy();

        // Property: No "no map" message should be displayed when coordinates are valid
        const noMapMessage = fixture.debugElement.query(By.css('[data-testid="no-map-message"]'));
        expect(noMapMessage).toBeFalsy();
      }
    ), { numRuns: 10 });
  });

  // **Feature: real-estate-listing-website, Property 3: Properties without valid coordinates do not display maps**
  it('should not display Google Maps interface when property has invalid coordinates', () => {
    fc.assert(fc.property(
      propertyWithInvalidCoordinatesGenerator,
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        // Property: Map section should NOT be present for properties with invalid coordinates
        const mapSection = fixture.debugElement.query(By.css('[data-testid="map-section"]'));
        expect(mapSection).toBeFalsy();

        // Property: Google Maps element should NOT be present
        const googleMap = fixture.debugElement.query(By.css('[data-testid="google-map"]'));
        expect(googleMap).toBeFalsy();

        // Property: "No map" message should be displayed when coordinates are invalid
        const noMapMessage = fixture.debugElement.query(By.css('[data-testid="no-map-message"]'));
        expect(noMapMessage).toBeTruthy();
      }
    ), { numRuns: 10 });
  });

  // **Feature: real-estate-listing-website, Property 3: Map coordinates are within valid geographic ranges**
  it('should only display maps for properties with coordinates within valid geographic ranges', () => {
    fc.assert(fc.property(
      fc.oneof(propertyWithValidCoordinatesGenerator, propertyWithInvalidCoordinatesGenerator),
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        const hasValidCoords = component.hasValidCoordinates();
        const mapSection = fixture.debugElement.query(By.css('[data-testid="map-section"]'));
        const noMapMessage = fixture.debugElement.query(By.css('[data-testid="no-map-message"]'));

        if (hasValidCoords) {
          // Property: Valid coordinates should show map
          expect(mapSection).toBeTruthy();
          expect(noMapMessage).toBeFalsy();
          
          // Verify coordinates are within valid ranges
          expect(property.latitude).toBeGreaterThanOrEqual(-90);
          expect(property.latitude).toBeLessThanOrEqual(90);
          expect(property.longitude).toBeGreaterThanOrEqual(-180);
          expect(property.longitude).toBeLessThanOrEqual(180);
          expect(property.latitude).not.toBeNaN();
          expect(property.longitude).not.toBeNaN();
        } else {
          // Property: Invalid coordinates should not show map
          expect(mapSection).toBeFalsy();
          expect(noMapMessage).toBeTruthy();
        }
      }
    ), { numRuns: 10 });
  });
});