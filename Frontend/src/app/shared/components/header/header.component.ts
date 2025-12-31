import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService, User } from '../../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="container">
        <div class="nav-brand">
          <a routerLink="/" class="brand-link">
            <div class="brand-logo">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
            <span class="brand-text">HomiveSPA</span>
          </a>
        </div>

        <nav class="nav-menu" [class.active]="isMenuOpen">
          <a routerLink="/properties" routerLinkActive="active" class="nav-link">Properties</a>
          
          <!-- Property Dropdown -->
          <div class="nav-dropdown">
            <button class="nav-dropdown-btn" (click)="togglePropertyMenu()">
              <span>Buy/Sell/Rent</span>
              <svg class="chevron" [class.rotated]="isPropertyMenuOpen" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.427 9.573L8 6l3.573 3.573a.5.5 0 0 1-.708.708L8 7.414l-2.865 2.867a.5.5 0 0 1-.708-.708z"/>
              </svg>
            </button>
            <div class="dropdown-menu" [class.active]="isPropertyMenuOpen">
              <a routerLink="/properties/buy" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.707 1.5Z"/>
                </svg>
                Buy Properties
              </a>
              <a routerLink="/properties/sell" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1H4z"/>
                </svg>
                Sell Properties
              </a>
              <a routerLink="/properties/rent" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M1 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3zm8 7.5a.5.5 0 0 0 1 0V5.707l1.146 1.147a.5.5 0 0 0 .708-.708l-2-2a.5.5 0 0 0-.708 0l-2 2a.5.5 0 1 0 .708.708L9 5.707V10.5z"/>
                </svg>
                Rent Properties
              </a>
              <hr class="dropdown-divider">
              <a routerLink="/properties/add" class="dropdown-item highlight">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                </svg>
                Add Property
              </a>
            </div>
          </div>

          <a routerLink="/blog" routerLinkActive="active" class="nav-link">Blog</a>
          <a routerLink="/mortgage-calculator" routerLinkActive="active" class="nav-link">Calculator</a>
          <a routerLink="/contact" routerLinkActive="active" class="nav-link">Contact</a>
          <a routerLink="/about" routerLinkActive="active" class="nav-link">About</a>
        </nav>

        <div class="nav-actions">
          <div *ngIf="!currentUser" class="auth-buttons">
            <a routerLink="/auth/login" class="btn btn-ghost">Sign In</a>
            <a routerLink="/auth/register" class="btn btn-primary">Sign Up</a>
          </div>

          <div *ngIf="currentUser" class="user-menu">
            <button class="user-button" (click)="toggleUserMenu()">
              <div class="user-avatar">
                <span>{{ getUserInitials() }}</span>
              </div>
              <span class="user-name">{{ currentUser.firstName }}</span>
              <svg class="chevron" [class.rotated]="isUserMenuOpen" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.427 9.573L8 6l3.573 3.573a.5.5 0 0 1-.708.708L8 7.414l-2.865 2.867a.5.5 0 0 1-.708-.708z"/>
              </svg>
            </button>

            <div class="dropdown-menu" [class.active]="isUserMenuOpen">
              <a routerLink="/dashboard" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                </svg>
                Dashboard
              </a>
              <a routerLink="/favorites" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 12.5l-5.5 3 1.5-6L0 6l6-.5L8 0l2 5.5L16 6l-4 3.5 1.5 6z"/>
                </svg>
                Favorites
              </a>
              <a routerLink="/dashboard/property-management" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2z"/>
                </svg>
                My Properties
              </a>
              <a routerLink="/dashboard/profile" class="dropdown-item">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4z"/>
                </svg>
                Profile
              </a>
              <hr class="dropdown-divider">
              <button class="dropdown-item logout-btn" (click)="logout()">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/>
                  <path d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/>
                </svg>
                Sign Out
              </button>
            </div>
          </div>

          <button class="mobile-menu-btn" (click)="toggleMobileMenu()">
            <svg *ngIf="!isMenuOpen" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
            <svg *ngIf="isMenuOpen" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Menu Overlay -->
      <div class="mobile-overlay" [class.active]="isMenuOpen" (click)="closeMobileMenu()"></div>
    </header>
  `,
  styles: [`
    .header {
      background: white;
      border-bottom: 1px solid var(--gray-200);
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(10px);
      box-shadow: var(--shadow-sm);
    }

    .container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4) var(--space-6);
      max-width: 1200px;
      margin: 0 auto;
    }

    .nav-brand .brand-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      text-decoration: none;
      color: var(--gray-900);
    }

    .brand-logo {
      display: flex;
      align-items: center;
      color: var(--primary-600);
    }

    .brand-text {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--gray-900);
    }

    .nav-menu {
      display: none;
      align-items: center;
      gap: var(--space-6);
    }

    .nav-link {
      text-decoration: none;
      color: var(--gray-600);
      font-weight: 500;
      padding: var(--space-2) 0;
      position: relative;
      transition: color 0.2s ease;
    }

    .nav-link:hover,
    .nav-link.active {
      color: var(--primary-600);
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: -1rem;
      left: 0;
      right: 0;
      height: 2px;
      background: var(--primary-600);
      border-radius: 1px;
    }

    .nav-dropdown {
      position: relative;
    }

    .nav-dropdown-btn {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      background: none;
      border: none;
      color: var(--gray-600);
      font-weight: 500;
      padding: var(--space-2) 0;
      cursor: pointer;
      transition: color 0.2s ease;
    }

    .nav-dropdown-btn:hover {
      color: var(--primary-600);
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .auth-buttons {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .user-menu {
      position: relative;
    }

    .user-button {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-2) var(--space-3);
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: background-color 0.2s ease;
    }

    .user-button:hover {
      background: var(--gray-100);
    }

    .user-avatar {
      width: 2rem;
      height: 2rem;
      background: var(--primary-600);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .user-name {
      font-weight: 500;
      color: var(--gray-700);
    }

    .chevron {
      transition: transform 0.2s ease;
      color: var(--gray-400);
    }

    .chevron.rotated {
      transform: rotate(180deg);
    }

    .dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      margin-top: var(--space-2);
      background: white;
      border: 1px solid var(--gray-200);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      min-width: 12rem;
      z-index: 50;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px);
      transition: all 0.2s ease;
    }

    .dropdown-menu.active {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      text-decoration: none;
      color: var(--gray-700);
      font-size: 0.875rem;
      transition: background-color 0.2s ease;
      border: none;
      background: transparent;
      width: 100%;
      text-align: left;
      cursor: pointer;
    }

    .dropdown-item:hover {
      background: var(--gray-50);
    }

    .dropdown-item.highlight {
      color: var(--primary-600);
      font-weight: 500;
    }

    .dropdown-item.highlight:hover {
      background: var(--primary-50);
    }

    .dropdown-divider {
      border: none;
      border-top: 1px solid var(--gray-200);
      margin: var(--space-1) 0;
    }

    .logout-btn {
      color: var(--error-600);
    }

    .logout-btn:hover {
      background: var(--error-50);
    }

    .mobile-menu-btn {
      display: block;
      background: transparent;
      border: none;
      color: var(--gray-600);
      cursor: pointer;
      padding: var(--space-1);
      border-radius: var(--radius-md);
      transition: background-color 0.2s ease;
    }

    .mobile-menu-btn:hover {
      background: var(--gray-100);
    }

    .mobile-overlay {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 40;
    }

    @media (min-width: 768px) {
      .nav-menu {
        display: flex;
      }

      .mobile-menu-btn {
        display: none;
      }
    }

    @media (max-width: 767px) {
      .nav-menu {
        position: fixed;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border-top: 1px solid var(--gray-200);
        flex-direction: column;
        padding: var(--space-4);
        gap: 0;
        transform: translateY(-100%);
        transition: transform 0.3s ease;
        z-index: 50;
        box-shadow: var(--shadow-lg);
      }

      .nav-menu.active {
        display: flex;
        transform: translateY(0);
      }

      .nav-link {
        padding: var(--space-3) 0;
        border-bottom: 1px solid var(--gray-100);
        width: 100%;
      }

      .nav-link:last-child {
        border-bottom: none;
      }

      .mobile-overlay.active {
        display: block;
      }

      .auth-buttons {
        flex-direction: column;
        width: 100%;
        gap: var(--space-2);
        margin-top: var(--space-4);
        padding-top: var(--space-4);
        border-top: 1px solid var(--gray-200);
      }

      .btn {
        width: 100%;
        justify-content: center;
      }

      .nav-dropdown-btn {
        width: 100%;
        justify-content: space-between;
        padding: var(--space-3) 0;
        border-bottom: 1px solid var(--gray-100);
      }

      .dropdown-menu {
        position: static;
        box-shadow: none;
        border: none;
        margin: 0;
        padding-left: var(--space-4);
        background: var(--gray-50);
      }
    }
  `]
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  isMenuOpen = false;
  isUserMenuOpen = false;
  isPropertyMenuOpen = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
      });

    // Close menus when clicking outside
    document.addEventListener('click', this.handleDocumentClick.bind(this));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('click', this.handleDocumentClick.bind(this));
  }

  private handleDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu')) {
      this.isUserMenuOpen = false;
    }
    if (!target.closest('.nav-dropdown')) {
      this.isPropertyMenuOpen = false;
    }
  }

  logout(): void {
    this.authService.logout();
    this.isUserMenuOpen = false;
    this.router.navigate(['/']);
  }

  getUserInitials(): string {
    if (!this.currentUser) return '';
    return `${this.currentUser.firstName[0]}${this.currentUser.lastName[0]}`.toUpperCase();
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
    this.isPropertyMenuOpen = false;
  }

  togglePropertyMenu(): void {
    this.isPropertyMenuOpen = !this.isPropertyMenuOpen;
    this.isUserMenuOpen = false;
  }

  toggleMobileMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMenuOpen = false;
  }
}