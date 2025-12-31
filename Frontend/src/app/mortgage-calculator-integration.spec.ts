import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { PropertyDetailComponent } from './features/properties/property-detail/property-detail.component';
import { Property, PropertyType, ListingType } from './models/property.interface';
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';

describe('Mortgage Calculator Integration', () => {
  let component: PropertyDetailComponent;
  let router: Router;
  let routerSpy: jasmine.Spy;

  beforeEach(() => {
    const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);
    const activatedRouteSpyObj = {
      params: of({ id: '1' }),
      queryParams: of({})
    };
    const apiServiceSpyObj = jasmine.createSpyObj('ApiService', ['getProperty', 'getProperties']);
    const authServiceSpyObj = jasmine.createSpyObj('AuthService', ['isAuthenticated']);

    TestBed.configureTestingModule({
      imports: [PropertyDetailComponent],
      providers: [
        { provide: Router, useValue: routerSpyObj },
        { provide: ActivatedRoute, useValue: activatedRouteSpyObj },
        { provide: ApiService, useValue: apiServiceSpyObj },
        { provide: AuthService, useValue: authServiceSpyObj }
      ]
    });

    const fixture = TestBed.createComponent(PropertyDetailComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    routerSpy = router.navigate as jasmine.Spy;
  });

  it('should navigate to mortgage calculator with property price', () => {
    // Set up a mock property
    const mockProperty: Property = {
      id: 1,
      title: 'Test Property',
      description: 'A test property',
      price: 500000,
      location: 'Test Location',
      city: 'Test City',
      zipCode: '12345',
      type: PropertyType.House,
      listingType: ListingType.Sale,
      bedrooms: 3,
      bathrooms: 2,
      areaSquareFeet: 2000,
      latitude: 40.7128,
      longitude: -74.0060,
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
      userId: 1,
      images: [],
      ownerName: 'Test Owner',
      ownerEmail: 'test@example.com',
      ownerPhone: '123-456-7890',
      isActive: true,
      isFeatured: false
    };

    component.property = mockProperty;

    // Call the method
    component.openMortgageCalculator();

    // Verify navigation was called with correct parameters
    expect(routerSpy).toHaveBeenCalledWith(['/mortgage-calculator'], {
      queryParams: { price: 500000 }
    });
  });

  it('should not navigate if property is null', () => {
    component.property = null;

    // Call the method
    component.openMortgageCalculator();

    // Verify navigation was not called
    expect(routerSpy).not.toHaveBeenCalled();
  });
});