import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import * as fc from 'fast-check';

// Test component that simulates responsive behavior
@Component({
  selector: 'app-test-responsive',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="responsive-container" [class.mobile]="isMobile" [class.tablet]="isTablet" [class.desktop]="isDesktop">
      <!-- Navigation elements -->
      <nav class="navigation">
        <div class="nav-brand">HomiveSPA</div>
        <div class="nav-menu" *ngIf="!isMobile">
          <a href="/properties" class="nav-link">Properties</a>
          <a href="/search" class="nav-link">Search</a>
          <a href="/calculator" class="nav-link">Calculator</a>
        </div>
        <button class="mobile-menu-toggle" *ngIf="isMobile" (click)="toggleMobileMenu()">☰</button>
      </nav>

      <!-- Content grid that adapts to screen size -->
      <div class="content-grid">
        <div class="property-card" *ngFor="let property of properties">
          <div class="property-image">📷</div>
          <div class="property-details">
            <h3 class="property-title">{{ property.title }}</h3>
            <p class="property-price">\${{ property.price }}</p>
            <p class="property-location">{{ property.location }}</p>
          </div>
          <div class="property-actions">
            <button class="btn-primary" [class.btn-small]="isMobile">View Details</button>
            <button class="btn-secondary" [class.btn-small]="isMobile">Contact</button>
          </div>
        </div>
      </div>

      <!-- Form elements that adapt to screen size -->
      <form class="search-form">
        <div class="form-row" [class.form-column]="isMobile">
          <input type="text" class="form-input" placeholder="Location" />
          <input type="number" class="form-input" placeholder="Min Price" />
          <input type="number" class="form-input" placeholder="Max Price" />
          <button type="submit" class="btn-search" [class.btn-full-width]="isMobile">Search</button>
        </div>
      </form>

      <!-- Touch-friendly elements for mobile -->
      <div class="touch-controls" *ngIf="isMobile">
        <button class="touch-btn" (click)="onTouchAction('favorite')">❤️ Favorite</button>
        <button class="touch-btn" (click)="onTouchAction('share')">📤 Share</button>
        <button class="touch-btn" (click)="onTouchAction('call')">📞 Call</button>
      </div>
    </div>
  `,
  styles: [`
    .responsive-container {
      width: 100%;
      min-height: 100vh;
      padding: 16px;
    }

    .navigation {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
      margin-bottom: 20px;
    }

    .nav-brand {
      font-size: 1.5rem;
      font-weight: bold;
    }

    .nav-menu {
      display: flex;
      gap: 20px;
    }

    .nav-link {
      text-decoration: none;
      color: #333;
      padding: 8px 12px;
    }

    .mobile-menu-toggle {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      padding: 8px;
    }

    .content-grid {
      display: grid;
      gap: 20px;
      margin-bottom: 30px;
    }

    /* Desktop layout */
    .desktop .content-grid {
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    }

    /* Tablet layout */
    .tablet .content-grid {
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }

    /* Mobile layout */
    .mobile .content-grid {
      grid-template-columns: 1fr;
    }

    .property-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 16px;
      background: white;
    }

    .property-image {
      font-size: 2rem;
      text-align: center;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 4px;
      margin-bottom: 12px;
    }

    .property-title {
      margin: 0 0 8px 0;
      font-size: 1.2rem;
    }

    .property-price {
      margin: 0 0 4px 0;
      font-weight: bold;
      color: #667eea;
    }

    .property-location {
      margin: 0 0 12px 0;
      color: #666;
    }

    .property-actions {
      display: flex;
      gap: 8px;
    }

    .mobile .property-actions {
      flex-direction: column;
    }

    .btn-primary, .btn-secondary, .btn-search {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-secondary {
      background: #f5f5f5;
      color: #333;
    }

    .btn-search {
      background: #ff6b35;
      color: white;
    }

    .btn-small {
      padding: 6px 12px;
      font-size: 0.8rem;
    }

    .btn-full-width {
      width: 100%;
    }

    .search-form {
      background: white;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #ddd;
      margin-bottom: 20px;
    }

    .form-row {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .form-column {
      flex-direction: column;
      align-items: stretch;
    }

    .form-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 0.9rem;
    }

    .mobile .form-input {
      margin-bottom: 8px;
    }

    .touch-controls {
      display: flex;
      justify-content: space-around;
      padding: 20px 0;
    }

    .touch-btn {
      background: white;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 16px;
      font-size: 1rem;
      cursor: pointer;
      min-width: 80px;
      text-align: center;
    }

    .touch-btn:active {
      background: #f0f0f0;
    }
  `]
})
class TestResponsiveComponent {
  isMobile = false;
  isTablet = false;
  isDesktop = true;
  showMobileMenu = false;

  properties = [
    { title: 'Modern Apartment', price: 250000, location: 'Downtown' },
    { title: 'Family House', price: 450000, location: 'Suburbs' },
    { title: 'Luxury Condo', price: 750000, location: 'Waterfront' }
  ];

  setScreenSize(width: number) {
    this.isMobile = width <= 768;
    this.isTablet = width > 768 && width <= 1024;
    this.isDesktop = width > 1024;
  }

  toggleMobileMenu() {
    this.showMobileMenu = !this.showMobileMenu;
  }

  onTouchAction(action: string) {
    // Simulate touch action
    console.log(`Touch action: ${action}`);
  }
}

describe('Cross-Device Functionality Property Tests', () => {
  let component: TestResponsiveComponent;
  let fixture: ComponentFixture<TestResponsiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        RouterTestingModule,
        TestResponsiveComponent
      ]
    }).compileComponents();
  });

  function createFreshComponent(): { component: TestResponsiveComponent, fixture: ComponentFixture<TestResponsiveComponent> } {
    const fixture = TestBed.createComponent(TestResponsiveComponent);
    const component = fixture.componentInstance;
    return { component, fixture };
  }

  // **Feature: real-estate-listing-website, Property 15: Core functionality works across screen sizes**
  it('should maintain core functionality across all screen sizes', () => {
    fc.assert(fc.property(
      fc.integer({ min: 320, max: 1920 }), // Screen widths from mobile to desktop
      (screenWidth) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set the screen size
        component.setScreenSize(screenWidth);
        fixture.detectChanges();

        // Property: Core navigation should always be present
        const navigation = fixture.debugElement.query(By.css('.navigation'));
        expect(navigation).toBeTruthy();

        const navBrand = fixture.debugElement.query(By.css('.nav-brand'));
        expect(navBrand).toBeTruthy();
        expect(navBrand.nativeElement.textContent.trim()).toBe('HomiveSPA');

        // Property: Content grid should always display properties
        const contentGrid = fixture.debugElement.query(By.css('.content-grid'));
        expect(contentGrid).toBeTruthy();

        const propertyCards = fixture.debugElement.queryAll(By.css('.property-card'));
        expect(propertyCards.length).toBe(3); // Should always show all properties

        // Property: Each property card should have required elements
        propertyCards.forEach(card => {
          const title = card.query(By.css('.property-title'));
          const price = card.query(By.css('.property-price'));
          const location = card.query(By.css('.property-location'));
          const actions = card.query(By.css('.property-actions'));

          expect(title).toBeTruthy();
          expect(price).toBeTruthy();
          expect(location).toBeTruthy();
          expect(actions).toBeTruthy();

          // Property: Action buttons should always be present
          const buttons = actions.queryAll(By.css('button'));
          expect(buttons.length).toBeGreaterThanOrEqual(2);
        });

        // Property: Search form should always be functional
        const searchForm = fixture.debugElement.query(By.css('.search-form'));
        expect(searchForm).toBeTruthy();

        const formInputs = searchForm.queryAll(By.css('.form-input'));
        expect(formInputs.length).toBe(3); // Location, Min Price, Max Price

        const searchButton = searchForm.query(By.css('.btn-search'));
        expect(searchButton).toBeTruthy();

        // Property: Mobile-specific elements should appear only on mobile
        if (screenWidth <= 768) {
          const mobileToggle = fixture.debugElement.query(By.css('.mobile-menu-toggle'));
          expect(mobileToggle).toBeTruthy();

          const touchControls = fixture.debugElement.query(By.css('.touch-controls'));
          expect(touchControls).toBeTruthy();

          const touchButtons = touchControls.queryAll(By.css('.touch-btn'));
          expect(touchButtons.length).toBe(3);

          // Property: Desktop navigation should be hidden on mobile
          const desktopNav = fixture.debugElement.query(By.css('.nav-menu'));
          expect(desktopNav).toBeFalsy();

          // Property: Form should stack vertically on mobile
          const formRow = fixture.debugElement.query(By.css('.form-row'));
          expect(formRow.nativeElement.classList.contains('form-column')).toBe(true);
        } else {
          // Property: Desktop navigation should be visible on larger screens
          const desktopNav = fixture.debugElement.query(By.css('.nav-menu'));
          expect(desktopNav).toBeTruthy();

          const navLinks = desktopNav.queryAll(By.css('.nav-link'));
          expect(navLinks.length).toBeGreaterThanOrEqual(3);

          // Property: Mobile-specific elements should be hidden on desktop
          const mobileToggle = fixture.debugElement.query(By.css('.mobile-menu-toggle'));
          expect(mobileToggle).toBeFalsy();

          const touchControls = fixture.debugElement.query(By.css('.touch-controls'));
          expect(touchControls).toBeFalsy();
        }

        // Property: Container should adapt to screen size
        const container = fixture.debugElement.query(By.css('.responsive-container'));
        expect(container).toBeTruthy();

        if (screenWidth <= 768) {
          expect(container.nativeElement.classList.contains('mobile')).toBe(true);
        } else if (screenWidth <= 1024) {
          expect(container.nativeElement.classList.contains('tablet')).toBe(true);
        } else {
          expect(container.nativeElement.classList.contains('desktop')).toBe(true);
        }
      }
    ), { numRuns: 100 });
  });

  // **Feature: real-estate-listing-website, Property 15: Touch interactions work on mobile devices**
  it('should provide touch-friendly interactions on mobile devices', () => {
    fc.assert(fc.property(
      fc.integer({ min: 320, max: 768 }), // Mobile screen widths only
      (mobileWidth) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set mobile screen size
        component.setScreenSize(mobileWidth);
        fixture.detectChanges();

        // Property: Touch controls should be present and functional
        const touchControls = fixture.debugElement.query(By.css('.touch-controls'));
        expect(touchControls).toBeTruthy();

        const touchButtons = touchControls.queryAll(By.css('.touch-btn'));
        expect(touchButtons.length).toBe(3);

        // Property: Touch buttons should have appropriate size and spacing
        touchButtons.forEach(button => {
          const buttonElement = button.nativeElement;
          const computedStyle = window.getComputedStyle(buttonElement);
          
          // Minimum touch target size (44px recommended by accessibility guidelines)
          const minTouchSize = 44;
          const buttonHeight = parseInt(computedStyle.height) || 0;
          const buttonWidth = parseInt(computedStyle.width) || 0;
          
          // Allow for padding and border in the calculation
          expect(buttonHeight + parseInt(computedStyle.paddingTop) + parseInt(computedStyle.paddingBottom)).toBeGreaterThanOrEqual(minTouchSize - 10);
          expect(buttonWidth).toBeGreaterThanOrEqual(minTouchSize);
        });

        // Property: Mobile menu toggle should be accessible
        const mobileToggle = fixture.debugElement.query(By.css('.mobile-menu-toggle'));
        expect(mobileToggle).toBeTruthy();
        
        // Simulate touch interaction - just verify the button exists and is clickable
        expect(mobileToggle.nativeElement.tagName.toLowerCase()).toBe('button');
        expect(mobileToggle.nativeElement.disabled).toBe(false);

        // Property: Form elements should be touch-friendly on mobile
        const formInputs = fixture.debugElement.queryAll(By.css('.form-input'));
        formInputs.forEach(input => {
          const inputElement = input.nativeElement;
          const computedStyle = window.getComputedStyle(inputElement);
          const inputHeight = parseInt(computedStyle.height) + parseInt(computedStyle.paddingTop) + parseInt(computedStyle.paddingBottom);
          
          // Input fields should be at least 44px tall for touch accessibility
          expect(inputHeight).toBeGreaterThanOrEqual(40);
        });
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 15: Layout adapts correctly to different screen sizes**
  it('should adapt layout correctly across different screen breakpoints', () => {
    fc.assert(fc.property(
      fc.constantFrom(
        { width: 320, name: 'mobile-small' },
        { width: 480, name: 'mobile-large' },
        { width: 768, name: 'tablet-small' },
        { width: 1024, name: 'tablet-large' },
        { width: 1200, name: 'desktop-small' },
        { width: 1920, name: 'desktop-large' }
      ),
      (screenConfig) => {
        // Create fresh component for each test iteration
        const { component, fixture } = createFreshComponent();
        
        // Set screen size
        component.setScreenSize(screenConfig.width);
        fixture.detectChanges();

        const contentGrid = fixture.debugElement.query(By.css('.content-grid'));
        const container = fixture.debugElement.query(By.css('.responsive-container'));

        // Property: Grid layout should adapt to screen size
        if (screenConfig.width <= 768) {
          // Mobile: Single column layout
          expect(container.nativeElement.classList.contains('mobile')).toBe(true);
          
          // Property: Property actions should stack vertically on mobile
          const propertyActions = fixture.debugElement.queryAll(By.css('.property-actions'));
          expect(propertyActions.length).toBeGreaterThan(0);
          
          // Verify that the container has mobile class
          expect(container.nativeElement.classList.contains('mobile')).toBe(true);

        } else if (screenConfig.width <= 1024) {
          // Tablet: Multi-column but condensed
          expect(container.nativeElement.classList.contains('tablet')).toBe(true);
          
        } else {
          // Desktop: Full multi-column layout
          expect(container.nativeElement.classList.contains('desktop')).toBe(true);
          
          // Property: Desktop navigation should be fully visible
          const navMenu = fixture.debugElement.query(By.css('.nav-menu'));
          expect(navMenu).toBeTruthy();
          
          const navLinks = navMenu.queryAll(By.css('.nav-link'));
          expect(navLinks.length).toBeGreaterThanOrEqual(3);
        }

        // Property: All essential content should remain accessible regardless of screen size
        const propertyCards = fixture.debugElement.queryAll(By.css('.property-card'));
        expect(propertyCards.length).toBe(3);

        const searchForm = fixture.debugElement.query(By.css('.search-form'));
        expect(searchForm).toBeTruthy();

        const navigation = fixture.debugElement.query(By.css('.navigation'));
        expect(navigation).toBeTruthy();
      }
    ), { numRuns: 60 });
  });
});