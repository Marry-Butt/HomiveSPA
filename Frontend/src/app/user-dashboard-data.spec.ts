import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Component, Injectable } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, BehaviorSubject } from 'rxjs';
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
  createdDate: string;
  updatedDate: string;
}

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  token: string;
  createdDate: string;
}

interface UserFavorite {
  id: number;
  userId: number;
  propertyId: number;
  property: Property;
  createdDate: string;
}

interface DashboardData {
  user: User;
  ownedProperties: Property[];
  favoriteProperties: UserFavorite[];
  totalViews: number;
  totalInquiries: number;
  recentActivity: any[];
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

// Mock Dashboard Service
@Injectable({
  providedIn: 'root'
})
class MockDashboardService {
  private userProperties: Map<number, Property[]> = new Map();
  private userFavorites: Map<number, UserFavorite[]> = new Map();
  private userStats: Map<number, { views: number, inquiries: number }> = new Map();

  constructor(private authService: MockAuthService) {}

  getDashboardData(): Promise<DashboardData | null> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return Promise.reject(new Error('User not authenticated'));
    }

    const ownedProperties = this.userProperties.get(currentUser.id) || [];
    const favoriteProperties = this.userFavorites.get(currentUser.id) || [];
    const stats = this.userStats.get(currentUser.id) || { views: 0, inquiries: 0 };

    const dashboardData: DashboardData = {
      user: currentUser,
      ownedProperties,
      favoriteProperties,
      totalViews: stats.views,
      totalInquiries: stats.inquiries,
      recentActivity: []
    };

    return Promise.resolve(dashboardData);
  }

  addUserProperty(userId: number, property: Property): void {
    const userProps = this.userProperties.get(userId) || [];
    this.userProperties.set(userId, [...userProps, property]);
  }

  addUserFavorite(userId: number, favorite: UserFavorite): void {
    const userFavs = this.userFavorites.get(userId) || [];
    this.userFavorites.set(userId, [...userFavs, favorite]);
  }

  setUserStats(userId: number, views: number, inquiries: number): void {
    this.userStats.set(userId, { views, inquiries });
  }

  getUserProperties(userId: number): Property[] {
    return this.userProperties.get(userId) || [];
  }

  getUserFavorites(userId: number): UserFavorite[] {
    return this.userFavorites.get(userId) || [];
  }

  clearUserData(userId: number): void {
    this.userProperties.delete(userId);
    this.userFavorites.delete(userId);
    this.userStats.delete(userId);
  }

  clearAllData(): void {
    this.userProperties.clear();
    this.userFavorites.clear();
    this.userStats.clear();
  }
}

// Test component that displays dashboard data
@Component({
  selector: 'app-test-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <div class="user-info" *ngIf="currentUser">
        <h1>Welcome, {{ currentUser.firstName }} {{ currentUser.lastName }}</h1>
        <p class="user-email">{{ currentUser.email }}</p>
        <p class="member-since">Member since: {{ currentUser.createdDate | date }}</p>
      </div>

      <div class="dashboard-content" *ngIf="dashboardData">
        <!-- User Statistics -->
        <div class="stats-section">
          <h2>Your Statistics</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-number">{{ dashboardData.ownedProperties.length }}</span>
              <span class="stat-label">Properties Listed</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ dashboardData.favoriteProperties.length }}</span>
              <span class="stat-label">Saved Favorites</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ dashboardData.totalViews }}</span>
              <span class="stat-label">Total Views</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ dashboardData.totalInquiries }}</span>
              <span class="stat-label">Inquiries Received</span>
            </div>
          </div>
        </div>

        <!-- Owned Properties -->
        <div class="owned-properties-section">
          <h2>Your Properties ({{ dashboardData.ownedProperties.length }})</h2>
          <div class="properties-grid" *ngIf="dashboardData.ownedProperties.length > 0; else noProperties">
            <div class="property-card" *ngFor="let property of dashboardData.ownedProperties">
              <h3 class="property-title">{{ property.title }}</h3>
              <p class="property-price">{{ property.price | currency }}</p>
              <p class="property-location">{{ property.location }}</p>
              <p class="property-type">{{ property.type }}</p>
              <p class="property-details">{{ property.bedrooms }} bed, {{ property.bathrooms }} bath</p>
              <p class="property-area">{{ property.areaSquareFeet }} sq ft</p>
              <p class="property-created">Listed: {{ property.createdDate | date }}</p>
              <div class="property-actions">
                <button class="btn-edit">Edit</button>
                <button class="btn-delete">Delete</button>
              </div>
            </div>
          </div>
          <ng-template #noProperties>
            <p class="no-data">You haven't listed any properties yet.</p>
          </ng-template>
        </div>

        <!-- Favorite Properties -->
        <div class="favorites-section">
          <h2>Your Favorites ({{ dashboardData.favoriteProperties.length }})</h2>
          <div class="favorites-grid" *ngIf="dashboardData.favoriteProperties.length > 0; else noFavorites">
            <div class="favorite-card" *ngFor="let favorite of dashboardData.favoriteProperties">
              <h3 class="favorite-title">{{ favorite.property.title }}</h3>
              <p class="favorite-price">{{ favorite.property.price | currency }}</p>
              <p class="favorite-location">{{ favorite.property.location }}</p>
              <p class="favorite-saved">Saved: {{ favorite.createdDate | date }}</p>
              <div class="favorite-actions">
                <button class="btn-view">View Details</button>
                <button class="btn-remove">Remove</button>
              </div>
            </div>
          </div>
          <ng-template #noFavorites>
            <p class="no-data">You haven't saved any favorites yet.</p>
          </ng-template>
        </div>
      </div>

      <div class="loading" *ngIf="!dashboardData && isAuthenticated()">
        <p>Loading dashboard data...</p>
      </div>

      <div class="not-authenticated" *ngIf="!isAuthenticated()">
        <p>Please log in to view your dashboard.</p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .user-info {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }

    .user-info h1 {
      margin: 0 0 10px 0;
      color: #333;
    }

    .user-email {
      color: #666;
      margin: 5px 0;
    }

    .member-since {
      color: #888;
      font-size: 0.9rem;
      margin: 5px 0 0 0;
    }

    .stats-section {
      margin-bottom: 30px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 15px;
    }

    .stat-item {
      background: white;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #ddd;
      text-align: center;
    }

    .stat-number {
      display: block;
      font-size: 2rem;
      font-weight: bold;
      color: #667eea;
      margin-bottom: 5px;
    }

    .stat-label {
      color: #666;
      font-size: 0.9rem;
    }

    .owned-properties-section,
    .favorites-section {
      margin-bottom: 30px;
    }

    .properties-grid,
    .favorites-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 15px;
    }

    .property-card,
    .favorite-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #ddd;
    }

    .property-title,
    .favorite-title {
      margin: 0 0 10px 0;
      color: #333;
      font-size: 1.2rem;
    }

    .property-price,
    .favorite-price {
      font-weight: bold;
      color: #667eea;
      margin: 5px 0;
    }

    .property-location,
    .favorite-location {
      color: #666;
      margin: 5px 0;
    }

    .property-type,
    .property-details,
    .property-area,
    .property-created,
    .favorite-saved {
      color: #888;
      font-size: 0.9rem;
      margin: 3px 0;
    }

    .property-actions,
    .favorite-actions {
      margin-top: 15px;
      display: flex;
      gap: 10px;
    }

    .btn-edit,
    .btn-delete,
    .btn-view,
    .btn-remove {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .btn-edit,
    .btn-view {
      background: #667eea;
      color: white;
    }

    .btn-delete,
    .btn-remove {
      background: #ff6b6b;
      color: white;
    }

    .no-data {
      color: #888;
      font-style: italic;
      text-align: center;
      padding: 40px;
    }

    .loading,
    .not-authenticated {
      text-align: center;
      padding: 40px;
      color: #666;
    }
  `]
})
class TestDashboardComponent {
  currentUser: User | null = null;
  dashboardData: DashboardData | null = null;

  constructor(
    private authService: MockAuthService,
    private dashboardService: MockDashboardService
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadDashboardData();
      } else {
        this.dashboardData = null;
      }
    });
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  private async loadDashboardData(): Promise<void> {
    try {
      this.dashboardData = await this.dashboardService.getDashboardData();
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.dashboardData = null;
    }
  }
}

describe('User Dashboard Data Property Tests', () => {
  let component: TestDashboardComponent;
  let fixture: ComponentFixture<TestDashboardComponent>;
  let authService: MockAuthService;
  let dashboardService: MockDashboardService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        HttpClientTestingModule,
        RouterTestingModule,
        TestDashboardComponent
      ],
      providers: [
        MockAuthService,
        MockDashboardService
      ]
    }).compileComponents();
  });

  function createFreshComponent(): {
    component: TestDashboardComponent,
    fixture: ComponentFixture<TestDashboardComponent>,
    authService: MockAuthService,
    dashboardService: MockDashboardService
  } {
    const fixture = TestBed.createComponent(TestDashboardComponent);
    const component = fixture.componentInstance;
    const authService = TestBed.inject(MockAuthService);
    const dashboardService = TestBed.inject(MockDashboardService);
    
    // Reset services for each test
    authService.setCurrentUser(null);
    dashboardService.clearAllData();
    
    return { component, fixture, authService, dashboardService };
  }

  // **Feature: real-estate-listing-website, Property 19: User dashboards show personal data**
  it('should display user personal data correctly in dashboard', async () => {
    await fc.assert(fc.asyncProperty(
      fc.record({
        user: fc.record({
          id: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          firstName: fc.constantFrom('John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana'),
          lastName: fc.constantFrom('Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'),
          token: fc.string({ minLength: 10, maxLength: 50 }),
          createdDate: fc.constantFrom('2020-01-01T00:00:00.000Z', '2021-06-15T12:30:00.000Z', '2022-12-31T23:59:59.999Z')
        }),
        ownedProperties: fc.array(
          fc.record({
            id: fc.integer({ min: 1, max: 10000 }),
            title: fc.constantFrom('Modern Apartment', 'Family House', 'Luxury Condo', 'Cozy Townhouse', 'Spacious Villa'),
            price: fc.integer({ min: 50000, max: 2000000 }),
            location: fc.constantFrom('Downtown', 'Suburbs', 'Waterfront', 'City Center', 'Uptown', 'Midtown'),
            type: fc.constantFrom('House', 'Apartment', 'Condo', 'Townhouse'),
            bedrooms: fc.integer({ min: 1, max: 6 }),
            bathrooms: fc.integer({ min: 1, max: 4 }),
            areaSquareFeet: fc.integer({ min: 500, max: 5000 }),
            description: fc.constantFrom('Beautiful property with great amenities', 'Perfect for families', 'Stunning views and modern design'),
            userId: fc.integer({ min: 1, max: 1000 }),
            createdDate: fc.constantFrom('2020-01-01T00:00:00.000Z', '2021-06-15T12:30:00.000Z', '2022-12-31T23:59:59.999Z'),
            updatedDate: fc.constantFrom('2020-01-01T00:00:00.000Z', '2021-06-15T12:30:00.000Z', '2022-12-31T23:59:59.999Z')
          }),
          { minLength: 0, maxLength: 5 }
        ),
        stats: fc.record({
          views: fc.integer({ min: 0, max: 10000 }),
          inquiries: fc.integer({ min: 0, max: 1000 })
        })
      }),
      async ({ user, ownedProperties, stats }) => {
        // Create fresh component for each test iteration
        const { component, fixture, authService, dashboardService } = createFreshComponent();

        // Property: Unauthenticated users should not see dashboard data
        fixture.detectChanges();
        expect(component.isAuthenticated()).toBe(false);
        expect(component.dashboardData).toBe(null);

        const notAuthElement = fixture.debugElement.nativeElement.querySelector('.not-authenticated');
        expect(notAuthElement).toBeTruthy();

        // Set up user data in the service
        for (const property of ownedProperties) {
          property.userId = user.id; // Ensure properties belong to the user
          dashboardService.addUserProperty(user.id, property);
        }

        dashboardService.setUserStats(user.id, stats.views, stats.inquiries);

        // Authenticate user
        authService.setCurrentUser(user);
        fixture.detectChanges();

        // Wait for async dashboard data loading
        await new Promise(resolve => setTimeout(resolve, 10));
        fixture.detectChanges();

        // Property: Authenticated users should see their personal information
        expect(component.isAuthenticated()).toBe(true);
        expect(component.currentUser).toEqual(user);
        expect(component.dashboardData).toBeTruthy();

        // Property: User info section should display user details
        const userInfoElement = fixture.debugElement.nativeElement.querySelector('.user-info');
        expect(userInfoElement).toBeTruthy();

        const welcomeHeader = userInfoElement.querySelector('h1');
        expect(welcomeHeader.textContent.trim()).toContain(user.firstName);
        expect(welcomeHeader.textContent.trim()).toContain(user.lastName);

        const emailElement = userInfoElement.querySelector('.user-email');
        expect(emailElement.textContent.trim()).toBe(user.email);

        // Property: Dashboard should show correct statistics
        const statsElements = fixture.debugElement.nativeElement.querySelectorAll('.stat-item');
        expect(statsElements.length).toBe(4);

        const propertiesCountStat = Array.from(statsElements).find((el: any) => 
          el.textContent.includes('Properties Listed')) as HTMLElement;
        expect(propertiesCountStat).toBeTruthy();
        expect(propertiesCountStat.querySelector('.stat-number')!.textContent!.trim()).toBe(ownedProperties.length.toString());

        const viewsStat = Array.from(statsElements).find((el: any) => 
          el.textContent.includes('Total Views')) as HTMLElement;
        expect(viewsStat).toBeTruthy();
        expect(viewsStat.querySelector('.stat-number')!.textContent!.trim()).toBe(stats.views.toString());

        const inquiriesStat = Array.from(statsElements).find((el: any) => 
          el.textContent.includes('Inquiries Received')) as HTMLElement;
        expect(inquiriesStat).toBeTruthy();
        expect(inquiriesStat.querySelector('.stat-number')!.textContent!.trim()).toBe(stats.inquiries.toString());

        // Property: Dashboard should display all owned properties
        if (ownedProperties.length > 0) {
          const propertyCards = fixture.debugElement.nativeElement.querySelectorAll('.property-card');
          expect(propertyCards.length).toBe(ownedProperties.length);

          // Property: Each property card should contain all required information
          for (let i = 0; i < ownedProperties.length; i++) {
            const card = propertyCards[i];
            const property = ownedProperties[i];

            const titleElement = card.querySelector('.property-title');
            expect(titleElement.textContent.trim()).toBe(property.title);

            const locationElement = card.querySelector('.property-location');
            expect(locationElement.textContent.trim()).toBe(property.location);

            const typeElement = card.querySelector('.property-type');
            expect(typeElement.textContent.trim()).toBe(property.type);

            // Property: Property cards should have management actions
            const actionsElement = card.querySelector('.property-actions');
            expect(actionsElement).toBeTruthy();
            
            const editButton = actionsElement.querySelector('.btn-edit');
            const deleteButton = actionsElement.querySelector('.btn-delete');
            expect(editButton).toBeTruthy();
            expect(deleteButton).toBeTruthy();
          }
        } else {
          // Property: Should show "no properties" message when user has no properties
          const noPropertiesElement = fixture.debugElement.nativeElement.querySelector('.owned-properties-section .no-data');
          expect(noPropertiesElement).toBeTruthy();
          expect(noPropertiesElement.textContent).toContain("haven't listed any properties");
        }

        // Property: Dashboard data should match what was set in the service
        expect(component.dashboardData!.user).toEqual(user);
        expect(component.dashboardData!.ownedProperties.length).toBe(ownedProperties.length);
        expect(component.dashboardData!.totalViews).toBe(stats.views);
        expect(component.dashboardData!.totalInquiries).toBe(stats.inquiries);
      }
    ), { numRuns: 50 });
  });

  // **Feature: real-estate-listing-website, Property 19: Dashboard handles empty data gracefully**
  it('should handle users with no properties or favorites gracefully', async () => {
    await fc.assert(fc.asyncProperty(
      fc.record({
        user: fc.record({
          id: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          firstName: fc.constantFrom('John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana'),
          lastName: fc.constantFrom('Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'),
          token: fc.string({ minLength: 10, maxLength: 50 }),
          createdDate: fc.constantFrom('2020-01-01T00:00:00.000Z', '2021-06-15T12:30:00.000Z', '2022-12-31T23:59:59.999Z')
        })
      }),
      async ({ user }) => {
        // Create fresh component for each test iteration
        const { component, fixture, authService, dashboardService } = createFreshComponent();

        // Don't add any properties or favorites for this user
        dashboardService.setUserStats(user.id, 0, 0);

        // Authenticate user
        authService.setCurrentUser(user);
        fixture.detectChanges();
        await new Promise(resolve => setTimeout(resolve, 10));
        fixture.detectChanges();

        // Property: Dashboard should load successfully even with no data
        expect(component.dashboardData).toBeTruthy();
        expect(component.dashboardData!.user).toEqual(user);
        expect(component.dashboardData!.ownedProperties.length).toBe(0);
        expect(component.dashboardData!.favoriteProperties.length).toBe(0);
        expect(component.dashboardData!.totalViews).toBe(0);
        expect(component.dashboardData!.totalInquiries).toBe(0);

        // Property: Statistics should show zeros
        const statsElements = fixture.debugElement.nativeElement.querySelectorAll('.stat-number');
        statsElements.forEach((statElement: any) => {
          expect(statElement.textContent.trim()).toBe('0');
        });

        // Property: Should show appropriate "no data" messages
        const noPropertiesMessage = fixture.debugElement.nativeElement.querySelector('.owned-properties-section .no-data');
        expect(noPropertiesMessage).toBeTruthy();
        expect(noPropertiesMessage.textContent).toContain("haven't listed any properties");

        const noFavoritesMessage = fixture.debugElement.nativeElement.querySelector('.favorites-section .no-data');
        expect(noFavoritesMessage).toBeTruthy();
        expect(noFavoritesMessage.textContent).toContain("haven't saved any favorites");

        // Property: Should not show any property or favorite cards
        const propertyCards = fixture.debugElement.nativeElement.querySelectorAll('.property-card');
        expect(propertyCards.length).toBe(0);

        const favoriteCards = fixture.debugElement.nativeElement.querySelectorAll('.favorite-card');
        expect(favoriteCards.length).toBe(0);
      }
    ), { numRuns: 30 });
  });
});