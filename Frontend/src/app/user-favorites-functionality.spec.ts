import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, Injectable } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject, throwError } from 'rxjs';
import * as fc from 'fast-check';

// Mock interfaces matching backend DTOs
interface Property {
  id: number;
  title: string;
  price: number;
  location: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  areaSquareFeet: number;
  description: string;
  userId: number;
}

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  token: string;
}

interface UserFavorite {
  id: number;
  userId: number;
  propertyId: number;
  property: Property;
  createdDate: string;
}

// Mock Authentication Service
@Injectable({
  providedIn: 'root'
})
class MockAuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  setCurrentUser(user: User | null) {
    this.currentUserSubject.next(user);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

// Mock Favorites Service
@Injectable({
  providedIn: 'root'
})
class MockFavoritesService {
  private favoritesSubject = new BehaviorSubject<UserFavorite[]>([]);
  public favorites$ = this.favoritesSubject.asObservable();
  private persistentFavorites: Map<number, UserFavorite[]> = new Map(); // Simulate persistent storage by user ID

  constructor(private authService: MockAuthService) {}

  getFavorites(): UserFavorite[] {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return [];
    }
    return this.persistentFavorites.get(currentUser.id) || [];
  }

  addToFavorites(propertyId: number): Promise<boolean> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return Promise.reject(new Error('User not authenticated'));
    }

    const userFavorites = this.persistentFavorites.get(currentUser.id) || [];
    const alreadyFavorited = userFavorites.some(fav => fav.propertyId === propertyId);
    
    if (alreadyFavorited) {
      return Promise.resolve(false); // Already in favorites
    }

    // Simulate adding to favorites
    const newFavorite: UserFavorite = {
      id: Date.now(),
      userId: currentUser.id,
      propertyId: propertyId,
      property: {
        id: propertyId,
        title: `Property ${propertyId}`,
        price: 100000 + propertyId * 1000,
        location: `Location ${propertyId}`,
        type: 'House',
        bedrooms: 3,
        bathrooms: 2,
        areaSquareFeet: 1500,
        description: `Description for property ${propertyId}`,
        userId: 1
      },
      createdDate: new Date().toISOString()
    };

    const updatedFavorites = [...userFavorites, newFavorite];
    this.persistentFavorites.set(currentUser.id, updatedFavorites);
    this.favoritesSubject.next(updatedFavorites);
    return Promise.resolve(true);
  }

  removeFromFavorites(propertyId: number): Promise<boolean> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return Promise.reject(new Error('User not authenticated'));
    }

    const userFavorites = this.persistentFavorites.get(currentUser.id) || [];
    const favoriteExists = userFavorites.some(fav => fav.propertyId === propertyId);
    
    if (!favoriteExists) {
      return Promise.resolve(false); // Not in favorites
    }

    const updatedFavorites = userFavorites.filter(fav => fav.propertyId !== propertyId);
    this.persistentFavorites.set(currentUser.id, updatedFavorites);
    this.favoritesSubject.next(updatedFavorites);
    return Promise.resolve(true);
  }

  isFavorite(propertyId: number): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return false;
    }

    const userFavorites = this.persistentFavorites.get(currentUser.id) || [];
    return userFavorites.some(fav => fav.propertyId === propertyId);
  }

  loadUserFavorites(): Promise<UserFavorite[]> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return Promise.reject(new Error('User not authenticated'));
    }

    // Simulate loading favorites from backend - get user's persistent favorites
    const userFavorites = this.persistentFavorites.get(currentUser.id) || [];
    this.favoritesSubject.next(userFavorites);
    return Promise.resolve(userFavorites);
  }
}

// Test component that uses favorites functionality
@Component({
  selector: 'app-test-favorites',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="favorites-container">
      <div class="user-status">
        <span *ngIf="currentUser" class="authenticated">
          Logged in as: {{ currentUser.firstName }} {{ currentUser.lastName }}
        </span>
        <span *ngIf="!currentUser" class="not-authenticated">
          Not logged in
        </span>
      </div>

      <div class="property-list">
        <div class="property-item" *ngFor="let property of properties">
          <h3>{{ property.title }}</h3>
          <p>Price: {{ property.price | currency }}</p>
          <p>Location: {{ property.location }}</p>
          
          <button 
            class="favorite-btn"
            [class.favorited]="isFavorite(property.id)"
            [disabled]="!isAuthenticated()"
            (click)="toggleFavorite(property.id)">
            {{ isFavorite(property.id) ? '❤️ Favorited' : '🤍 Add to Favorites' }}
          </button>
        </div>
      </div>

      <div class="favorites-list" *ngIf="isAuthenticated()">
        <h2>My Favorites ({{ favorites.length }})</h2>
        <div class="favorite-item" *ngFor="let favorite of favorites">
          <h4>{{ favorite.property.title }}</h4>
          <p>{{ favorite.property.price | currency }}</p>
          <button (click)="removeFromFavorites(favorite.propertyId)">Remove</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .favorites-container {
      padding: 20px;
    }
    .property-item, .favorite-item {
      border: 1px solid #ddd;
      padding: 15px;
      margin: 10px 0;
      border-radius: 5px;
    }
    .favorite-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .favorite-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .favorited {
      background-color: #ff6b6b;
      color: white;
    }
    .authenticated {
      color: green;
    }
    .not-authenticated {
      color: red;
    }
  `]
})
class TestFavoritesComponent {
  currentUser: User | null = null;
  favorites: UserFavorite[] = [];
  
  properties: Property[] = [
    {
      id: 1,
      title: 'Modern Apartment',
      price: 250000,
      location: 'Downtown',
      type: 'Apartment',
      bedrooms: 2,
      bathrooms: 1,
      areaSquareFeet: 1000,
      description: 'A modern apartment in the heart of downtown',
      userId: 1
    },
    {
      id: 2,
      title: 'Family House',
      price: 450000,
      location: 'Suburbs',
      type: 'House',
      bedrooms: 4,
      bathrooms: 3,
      areaSquareFeet: 2000,
      description: 'Perfect family home with large yard',
      userId: 1
    }
  ];

  constructor(
    private authService: MockAuthService,
    private favoritesService: MockFavoritesService
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadFavorites();
      } else {
        // Don't clear favorites immediately on logout - they should persist in the service
        // Only clear the component's view
        this.favorites = [];
      }
    });

    this.favoritesService.favorites$.subscribe(favorites => {
      // Only update if user is authenticated
      if (this.authService.isAuthenticated()) {
        this.favorites = favorites;
      }
    });
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  isFavorite(propertyId: number): boolean {
    return this.favoritesService.isFavorite(propertyId);
  }

  async toggleFavorite(propertyId: number): Promise<void> {
    if (!this.isAuthenticated()) {
      return;
    }

    try {
      if (this.isFavorite(propertyId)) {
        await this.favoritesService.removeFromFavorites(propertyId);
      } else {
        await this.favoritesService.addToFavorites(propertyId);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }

  async removeFromFavorites(propertyId: number): Promise<void> {
    try {
      await this.favoritesService.removeFromFavorites(propertyId);
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  }

  private async loadFavorites(): Promise<void> {
    try {
      await this.favoritesService.loadUserFavorites();
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  }
}

describe('User Favorites Functionality Property Tests', () => {
  let component: TestFavoritesComponent;
  let fixture: ComponentFixture<TestFavoritesComponent>;
  let authService: MockAuthService;
  let favoritesService: MockFavoritesService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        HttpClientTestingModule,
        RouterTestingModule,
        TestFavoritesComponent
      ],
      providers: [
        MockAuthService,
        MockFavoritesService
      ]
    }).compileComponents();
  });

  function createFreshComponent(): {
    component: TestFavoritesComponent,
    fixture: ComponentFixture<TestFavoritesComponent>,
    authService: MockAuthService,
    favoritesService: MockFavoritesService
  } {
    const fixture = TestBed.createComponent(TestFavoritesComponent);
    const component = fixture.componentInstance;
    const authService = TestBed.inject(MockAuthService);
    const favoritesService = TestBed.inject(MockFavoritesService);
    
    // Reset services for each test
    authService.setCurrentUser(null);
    favoritesService['favoritesSubject'].next([]);
    favoritesService['persistentFavorites'].clear();
    
    return { component, fixture, authService, favoritesService };
  }

  // **Feature: real-estate-listing-website, Property 18: Authenticated users can save favorites**
  it('should allow authenticated users to save and manage favorites', async () => {
    await fc.assert(fc.asyncProperty(
      fc.record({
        user: fc.record({
          id: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          firstName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          lastName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          token: fc.string({ minLength: 10, maxLength: 50 })
        }),
        propertyIds: fc.array(fc.integer({ min: 1, max: 100 }), { minLength: 1, maxLength: 10 }).map(arr => [...new Set(arr)]) // Unique property IDs
      }),
      async ({ user, propertyIds }) => {
        // Create fresh component for each test iteration
        const { component, fixture, authService, favoritesService } = createFreshComponent();

        // Property: Unauthenticated users cannot save favorites
        fixture.detectChanges();
        expect(component.isAuthenticated()).toBe(false);
        
        // Try to add favorite while not authenticated - should fail
        try {
          await favoritesService.addToFavorites(propertyIds[0]);
          expect(false).toBe(true); // Should not reach here
        } catch (error) {
          expect(error).toBeDefined();
        }

        // Property: Authenticating a user enables favorites functionality
        authService.setCurrentUser(user);
        fixture.detectChanges();
        
        expect(component.isAuthenticated()).toBe(true);
        expect(component.currentUser).toEqual(user);

        // Property: Authenticated users can add properties to favorites
        const initialFavoritesCount = component.favorites.length;
        expect(initialFavoritesCount).toBe(0);

        // Add each property to favorites
        for (const propertyId of propertyIds) {
          const wasAdded = await favoritesService.addToFavorites(propertyId);
          expect(wasAdded).toBe(true);
          expect(favoritesService.isFavorite(propertyId)).toBe(true);
        }

        // Property: Favorites list should contain all added properties
        expect(component.favorites.length).toBe(propertyIds.length);
        
        // Property: Each favorited property should be retrievable
        for (const propertyId of propertyIds) {
          const favorite = component.favorites.find(fav => fav.propertyId === propertyId);
          expect(favorite).toBeDefined();
          expect(favorite!.userId).toBe(user.id);
          expect(favorite!.propertyId).toBe(propertyId);
          expect(favorite!.property).toBeDefined();
        }

        // Property: Adding the same property twice should not create duplicates
        const duplicatePropertyId = propertyIds[0];
        const wasAddedAgain = await favoritesService.addToFavorites(duplicatePropertyId);
        expect(wasAddedAgain).toBe(false); // Should return false for duplicate
        expect(component.favorites.length).toBe(propertyIds.length); // Count should remain the same

        // Property: Users can remove properties from favorites
        const propertyToRemove = propertyIds[0];
        const wasRemoved = await favoritesService.removeFromFavorites(propertyToRemove);
        expect(wasRemoved).toBe(true);
        expect(favoritesService.isFavorite(propertyToRemove)).toBe(false);
        expect(component.favorites.length).toBe(propertyIds.length - 1);

        // Property: Removing a non-favorited property should return false
        const wasRemovedAgain = await favoritesService.removeFromFavorites(propertyToRemove);
        expect(wasRemovedAgain).toBe(false);
        expect(component.favorites.length).toBe(propertyIds.length - 1);

        // Property: Logging out should clear favorites access
        authService.setCurrentUser(null);
        fixture.detectChanges();
        
        expect(component.isAuthenticated()).toBe(false);
        expect(component.currentUser).toBe(null);
        expect(component.favorites.length).toBe(0); // Should be cleared on logout
      }
    ), { numRuns: 100 });
  });

  // **Feature: real-estate-listing-website, Property 18: Favorites persist across sessions for authenticated users**
  it('should persist favorites across user sessions', async () => {
    await fc.assert(fc.asyncProperty(
      fc.record({
        user: fc.record({
          id: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          firstName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          lastName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          token: fc.string({ minLength: 10, maxLength: 50 })
        }),
        favoritePropertyIds: fc.array(fc.integer({ min: 1, max: 100 }), { minLength: 1, maxLength: 5 }).map(arr => [...new Set(arr)])
      }),
      async ({ user, favoritePropertyIds }) => {
        // Create fresh component for each test iteration
        const { component, fixture, authService, favoritesService } = createFreshComponent();

        // Property: User can build up a favorites list
        authService.setCurrentUser(user);
        fixture.detectChanges();

        // Add favorites
        for (const propertyId of favoritePropertyIds) {
          await favoritesService.addToFavorites(propertyId);
        }

        expect(component.favorites.length).toBe(favoritePropertyIds.length);

        // Property: Favorites should be loadable after "session restart"
        // Simulate logging out and back in
        authService.setCurrentUser(null);
        fixture.detectChanges();
        expect(component.favorites.length).toBe(0);

        // Log back in - favorites should be restored
        authService.setCurrentUser(user);
        fixture.detectChanges();
        
        const loadedFavorites = await favoritesService.loadUserFavorites();
        expect(loadedFavorites.length).toBe(favoritePropertyIds.length);

        // Property: All original favorites should still be present
        for (const propertyId of favoritePropertyIds) {
          expect(favoritesService.isFavorite(propertyId)).toBe(true);
          const favorite = component.favorites.find(fav => fav.propertyId === propertyId);
          expect(favorite).toBeDefined();
        }
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 18: Favorite status is correctly reflected in UI**
  it('should correctly reflect favorite status in the user interface', async () => {
    await fc.assert(fc.asyncProperty(
      fc.record({
        user: fc.record({
          id: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          firstName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          lastName: fc.string({ minLength: 2, maxLength: 20 }).filter(s => /^[a-zA-Z]+$/.test(s)),
          token: fc.string({ minLength: 10, maxLength: 50 })
        }),
        propertyId: fc.integer({ min: 1, max: 100 })
      }),
      async ({ user, propertyId }) => {
        // Create fresh component for each test iteration
        const { component, fixture, authService, favoritesService } = createFreshComponent();

        // Property: UI should show not authenticated state initially
        fixture.detectChanges();
        
        const notAuthenticatedElement = fixture.debugElement.nativeElement.querySelector('.not-authenticated');
        expect(notAuthenticatedElement).toBeTruthy();
        expect(notAuthenticatedElement.textContent.trim()).toBe('Not logged in');

        // Property: Favorite buttons should be disabled when not authenticated
        const favoriteButtons = fixture.debugElement.nativeElement.querySelectorAll('.favorite-btn');
        favoriteButtons.forEach((button: HTMLButtonElement) => {
          expect(button.disabled).toBe(true);
        });

        // Authenticate user
        authService.setCurrentUser(user);
        fixture.detectChanges();

        // Property: UI should show authenticated state
        const authenticatedElement = fixture.debugElement.nativeElement.querySelector('.authenticated');
        expect(authenticatedElement).toBeTruthy();
        expect(authenticatedElement.textContent.trim()).toContain(user.firstName);
        expect(authenticatedElement.textContent.trim()).toContain(user.lastName);

        // Property: Favorite buttons should be enabled when authenticated
        const enabledFavoriteButtons = fixture.debugElement.nativeElement.querySelectorAll('.favorite-btn');
        enabledFavoriteButtons.forEach((button: HTMLButtonElement) => {
          expect(button.disabled).toBe(false);
        });

        // Property: Initially, no properties should be favorited
        expect(component.favorites.length).toBe(0);
        
        // Find a favorite button for our test property (use first available if not found)
        const availableProperties = component.properties;
        const testProperty = availableProperties.find(p => p.id === propertyId) || availableProperties[0];
        
        // Property: Button text should reflect non-favorited state initially
        expect(component.isFavorite(testProperty.id)).toBe(false);

        // Add to favorites
        await favoritesService.addToFavorites(testProperty.id);
        fixture.detectChanges();

        // Property: UI should reflect favorited state
        expect(component.isFavorite(testProperty.id)).toBe(true);
        expect(component.favorites.length).toBe(1);

        // Property: Favorites list should show the favorited property
        const favoritesListElement = fixture.debugElement.nativeElement.querySelector('.favorites-list');
        expect(favoritesListElement).toBeTruthy();
        
        const favoriteItems = fixture.debugElement.nativeElement.querySelectorAll('.favorite-item');
        expect(favoriteItems.length).toBe(1);

        // Remove from favorites
        await favoritesService.removeFromFavorites(testProperty.id);
        fixture.detectChanges();

        // Property: UI should reflect non-favorited state again
        expect(component.isFavorite(testProperty.id)).toBe(false);
        expect(component.favorites.length).toBe(0);

        const updatedFavoriteItems = fixture.debugElement.nativeElement.querySelectorAll('.favorite-item');
        expect(updatedFavoriteItems.length).toBe(0);
      }
    ), { numRuns: 75 });
  });
});