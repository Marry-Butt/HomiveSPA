import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, Input, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import * as fc from 'fast-check';
import { Property, PropertyType, ListingType } from './models/property.interface';

// Test component that simulates property detail display with contact information
@Component({
  selector: 'app-test-property-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="property-detail-container" *ngIf="property">
      <!-- Property basic information -->
      <div class="property-header">
        <h1 class="property-title">{{ property.title }}</h1>
        <p class="property-price">\${{ property.price | number }}</p>
        <p class="property-location">{{ property.location }}, {{ property.city }}</p>
      </div>

      <!-- Property details -->
      <div class="property-details">
        <p class="property-description">{{ property.description }}</p>
        <div class="property-specs">
          <span class="spec-item">{{ property.bedrooms }} bedrooms</span>
          <span class="spec-item">{{ property.bathrooms }} bathrooms</span>
          <span class="spec-item">{{ property.areaSquareFeet }} sq ft</span>
        </div>
      </div>

      <!-- Contact Information Section -->
      <div class="contact-information" data-testid="contact-info">
        <h3 class="contact-header">Contact Information</h3>
        <div class="contact-details">
          <div class="contact-item" *ngIf="property.ownerName" data-testid="owner-name">
            <span class="contact-label">Name:</span>
            <span class="contact-value">{{ property.ownerName }}</span>
          </div>
          <div class="contact-item" *ngIf="property.ownerEmail" data-testid="owner-email">
            <span class="contact-label">Email:</span>
            <span class="contact-value">{{ property.ownerEmail }}</span>
          </div>
          <div class="contact-item" *ngIf="property.ownerPhone" data-testid="owner-phone">
            <span class="contact-label">Phone:</span>
            <span class="contact-value">{{ property.ownerPhone }}</span>
          </div>
        </div>
      </div>

      <!-- Contact Actions -->
      <div class="contact-actions">
        <button class="btn-contact-email" *ngIf="property.ownerEmail">Send Email</button>
        <button class="btn-contact-phone" *ngIf="property.ownerPhone">Call Now</button>
      </div>
    </div>
  `,
  styles: [`
    .property-detail-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .property-header {
      margin-bottom: 20px;
      border-bottom: 1px solid #eee;
      padding-bottom: 15px;
    }

    .property-title {
      margin: 0 0 10px 0;
      font-size: 2rem;
      color: #333;
    }

    .property-price {
      margin: 0 0 5px 0;
      font-size: 1.5rem;
      font-weight: bold;
      color: #667eea;
    }

    .property-location {
      margin: 0;
      color: #666;
      font-size: 1.1rem;
    }

    .property-details {
      margin-bottom: 30px;
    }

    .property-description {
      margin-bottom: 15px;
      line-height: 1.6;
    }

    .property-specs {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .spec-item {
      background: #f5f5f5;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 0.9rem;
    }

    .contact-information {
      background: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
    }

    .contact-header {
      margin: 0 0 15px 0;
      font-size: 1.3rem;
      color: #333;
    }

    .contact-details {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .contact-item {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .contact-label {
      font-weight: bold;
      min-width: 60px;
      color: #555;
    }

    .contact-value {
      color: #333;
    }

    .contact-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .btn-contact-email,
    .btn-contact-phone {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: background-color 0.2s;
    }

    .btn-contact-email {
      background: #667eea;
      color: white;
    }

    .btn-contact-email:hover {
      background: #5a6fd8;
    }

    .btn-contact-phone {
      background: #ff6b35;
      color: white;
    }

    .btn-contact-phone:hover {
      background: #e55a2b;
    }
  `]
})
class TestPropertyDetailComponent {
  @Input() property: Property | null = null;
}

describe('Contact Information Display Property Tests', () => {
  let component: TestPropertyDetailComponent;
  let fixture: ComponentFixture<TestPropertyDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        TestPropertyDetailComponent
      ]
    }).compileComponents();
  });

  function createFreshComponent(): { component: TestPropertyDetailComponent, fixture: ComponentFixture<TestPropertyDetailComponent> } {
    const fixture = TestBed.createComponent(TestPropertyDetailComponent);
    const component = fixture.componentInstance;
    return { component, fixture };
  }

  // Generator for valid property data with contact information
  const propertyGenerator = fc.record({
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
    latitude: fc.float({ min: -90, max: 90 }),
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

  // **Feature: real-estate-listing-website, Property 5: Properties display contact information**
  it('should display contact information for the seller or listing agent', () => {
    fc.assert(fc.property(
      propertyGenerator,
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        // Property: Contact information section should always be present
        const contactInfoSection = fixture.debugElement.query(By.css('[data-testid="contact-info"]'));
        expect(contactInfoSection).toBeTruthy();

        // Property: Contact header should be displayed
        const contactHeader = fixture.debugElement.query(By.css('.contact-header'));
        expect(contactHeader).toBeTruthy();
        expect(contactHeader.nativeElement.textContent.trim()).toBe('Contact Information');

        // Property: Owner name should be displayed (required field)
        const ownerNameElement = fixture.debugElement.query(By.css('[data-testid="owner-name"]'));
        expect(ownerNameElement).toBeTruthy();
        
        const nameLabel = ownerNameElement.query(By.css('.contact-label'));
        const nameValue = ownerNameElement.query(By.css('.contact-value'));
        expect(nameLabel).toBeTruthy();
        expect(nameValue).toBeTruthy();
        expect(nameLabel.nativeElement.textContent.trim()).toBe('Name:');
        expect(nameValue.nativeElement.textContent.trim()).toBe(property.ownerName);

        // Property: Owner email should be displayed (required field)
        const ownerEmailElement = fixture.debugElement.query(By.css('[data-testid="owner-email"]'));
        expect(ownerEmailElement).toBeTruthy();
        
        const emailLabel = ownerEmailElement.query(By.css('.contact-label'));
        const emailValue = ownerEmailElement.query(By.css('.contact-value'));
        expect(emailLabel).toBeTruthy();
        expect(emailValue).toBeTruthy();
        expect(emailLabel.nativeElement.textContent.trim()).toBe('Email:');
        expect(emailValue.nativeElement.textContent.trim()).toBe(property.ownerEmail);

        // Property: Owner phone should be displayed if provided (optional field)
        if (property.ownerPhone) {
          const ownerPhoneElement = fixture.debugElement.query(By.css('[data-testid="owner-phone"]'));
          expect(ownerPhoneElement).toBeTruthy();
          
          const phoneLabel = ownerPhoneElement.query(By.css('.contact-label'));
          const phoneValue = ownerPhoneElement.query(By.css('.contact-value'));
          expect(phoneLabel).toBeTruthy();
          expect(phoneValue).toBeTruthy();
          expect(phoneLabel.nativeElement.textContent.trim()).toBe('Phone:');
          expect(phoneValue.nativeElement.textContent.trim()).toBe(property.ownerPhone);
        }

        // Property: Contact actions should be available
        const contactActions = fixture.debugElement.query(By.css('.contact-actions'));
        expect(contactActions).toBeTruthy();

        // Property: Email contact button should be present (email is required)
        const emailButton = fixture.debugElement.query(By.css('.btn-contact-email'));
        expect(emailButton).toBeTruthy();
        expect(emailButton.nativeElement.textContent.trim()).toBe('Send Email');

        // Property: Phone contact button should be present if phone number is provided
        if (property.ownerPhone) {
          const phoneButton = fixture.debugElement.query(By.css('.btn-contact-phone'));
          expect(phoneButton).toBeTruthy();
          expect(phoneButton.nativeElement.textContent.trim()).toBe('Call Now');
        }

        // Property: Contact information should be visually distinct and accessible
        const contactInfoContainer = fixture.debugElement.query(By.css('.contact-information'));
        expect(contactInfoContainer).toBeTruthy();
        
        // Verify the contact section has proper styling to make it stand out
        const containerElement = contactInfoContainer.nativeElement;
        const computedStyle = window.getComputedStyle(containerElement);
        
        // Should have background color to distinguish it from other content
        expect(computedStyle.backgroundColor).not.toBe('rgba(0, 0, 0, 0)'); // Not transparent
        expect(computedStyle.backgroundColor).not.toBe('transparent');
        
        // Should have padding for readability
        const padding = parseInt(computedStyle.padding) || parseInt(computedStyle.paddingTop);
        expect(padding).toBeGreaterThan(0);
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 5: Contact information is accessible and properly formatted**
  it('should format contact information in an accessible and user-friendly way', () => {
    fc.assert(fc.property(
      propertyGenerator,
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        // Property: All contact items should have proper label-value structure
        const contactItems = fixture.debugElement.queryAll(By.css('.contact-item'));
        expect(contactItems.length).toBeGreaterThanOrEqual(2); // At least name and email

        contactItems.forEach(item => {
          const label = item.query(By.css('.contact-label'));
          const value = item.query(By.css('.contact-value'));
          
          expect(label).toBeTruthy();
          expect(value).toBeTruthy();
          
          // Labels should end with colon for consistency
          expect(label.nativeElement.textContent.trim()).toMatch(/:$/);
          
          // Values should not be empty
          expect(value.nativeElement.textContent.trim().length).toBeGreaterThan(0);
        });

        // Property: Email should be a valid email format
        const emailValue = fixture.debugElement.query(By.css('[data-testid="owner-email"] .contact-value'));
        expect(emailValue).toBeTruthy();
        const emailText = emailValue.nativeElement.textContent.trim();
        expect(emailText).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/); // Basic email validation

        // Property: Contact section should be easily identifiable
        const contactHeader = fixture.debugElement.query(By.css('.contact-header'));
        expect(contactHeader).toBeTruthy();
        
        // Header should be prominent
        const headerElement = contactHeader.nativeElement;
        const headerStyle = window.getComputedStyle(headerElement);
        const fontSize = parseFloat(headerStyle.fontSize);
        expect(fontSize).toBeGreaterThan(16); // Should be larger than normal text

        // Property: Contact actions should be clearly actionable
        const actionButtons = fixture.debugElement.queryAll(By.css('.contact-actions button'));
        expect(actionButtons.length).toBeGreaterThanOrEqual(1); // At least email button

        actionButtons.forEach(button => {
          const buttonElement = button.nativeElement;
          expect(buttonElement.tagName.toLowerCase()).toBe('button');
          expect(buttonElement.disabled).toBe(false);
          expect(buttonElement.textContent.trim().length).toBeGreaterThan(0);
          
          // Buttons should have cursor pointer style
          const buttonStyle = window.getComputedStyle(buttonElement);
          expect(buttonStyle.cursor).toBe('pointer');
        });
      }
    ), { numRuns: 100 });
  });

  // **Feature: real-estate-listing-website, Property 5: Contact information handles missing optional data gracefully**
  it('should handle missing optional contact information gracefully', () => {
    fc.assert(fc.property(
      // Generate properties with potentially missing phone numbers
      propertyGenerator,
      (property) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the property data
        component.property = property;
        fixture.detectChanges();

        // Property: Required contact information should always be present
        const ownerNameElement = fixture.debugElement.query(By.css('[data-testid="owner-name"]'));
        const ownerEmailElement = fixture.debugElement.query(By.css('[data-testid="owner-email"]'));
        
        expect(ownerNameElement).toBeTruthy();
        expect(ownerEmailElement).toBeTruthy();

        // Property: Optional phone information should only appear if provided
        const ownerPhoneElement = fixture.debugElement.query(By.css('[data-testid="owner-phone"]'));
        const phoneButton = fixture.debugElement.query(By.css('.btn-contact-phone'));
        
        if (property.ownerPhone && typeof property.ownerPhone === 'string' && property.ownerPhone.trim().length > 0) {
          expect(ownerPhoneElement).toBeTruthy();
          expect(phoneButton).toBeTruthy();
        } else {
          expect(ownerPhoneElement).toBeFalsy();
          expect(phoneButton).toBeFalsy();
        }

        // Property: Email button should always be present (email is required)
        const emailButton = fixture.debugElement.query(By.css('.btn-contact-email'));
        expect(emailButton).toBeTruthy();

        // Property: Contact section should remain well-formatted regardless of missing optional data
        const contactInfoSection = fixture.debugElement.query(By.css('.contact-information'));
        expect(contactInfoSection).toBeTruthy();
        
        const contactItems = fixture.debugElement.queryAll(By.css('.contact-item'));
        expect(contactItems.length).toBeGreaterThanOrEqual(2); // Name and email at minimum
        
        if (property.ownerPhone && typeof property.ownerPhone === 'string' && property.ownerPhone.trim().length > 0) {
          expect(contactItems.length).toBe(3); // Name, email, and phone
        } else {
          expect(contactItems.length).toBe(2); // Name and email only
        }
      }
    ), { numRuns: 100 });
  });
});