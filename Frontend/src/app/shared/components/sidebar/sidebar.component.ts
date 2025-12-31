import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  children?: NavigationItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="sidenav-container">
      <div class="sidenav" [class.mobile-hidden]="isMobile && !sidebarOpen">
        <div class="sidenav-content">
          <!-- User Section -->
          <div class="user-section">
            <div class="user-avatar">
              👤
            </div>
            <div class="user-info">
              <p class="user-name">Guest User</p>
              <p class="user-status">Not logged in</p>
            </div>
          </div>

          <hr class="divider">

          <!-- Navigation Menu -->
          <nav class="nav-list">
            <ng-container *ngFor="let item of navigationItems">
              <a 
                [routerLink]="item.route" 
                routerLinkActive="active-link"
                class="nav-item"
                (click)="closeSidebarOnMobile()">
                <span class="nav-icon">{{ getIcon(item.icon) }}</span>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            </ng-container>

            <hr class="divider">

            <!-- Property Types -->
            <h3 class="nav-header">Property Types</h3>
            <ng-container *ngFor="let type of propertyTypes">
              <a 
                [routerLink]="type.route" 
                routerLinkActive="active-link"
                class="nav-item"
                (click)="closeSidebarOnMobile()">
                <span class="nav-icon">{{ getIcon(type.icon) }}</span>
                <span class="nav-label">{{ type.label }}</span>
              </a>
            </ng-container>

            <hr class="divider">

            <!-- User Actions -->
            <h3 class="nav-header">Account</h3>
            <ng-container *ngFor="let action of userActions">
              <a 
                [routerLink]="action.route" 
                routerLinkActive="active-link"
                class="nav-item"
                (click)="closeSidebarOnMobile()">
                <span class="nav-icon">{{ getIcon(action.icon) }}</span>
                <span class="nav-label">{{ action.label }}</span>
              </a>
            </ng-container>
          </nav>
        </div>
      </div>

      <div class="main-content" [class.sidebar-open]="!isMobile || sidebarOpen">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .sidenav-container {
      display: flex;
      min-height: 100vh;
    }

    .sidenav {
      width: 280px;
      background-color: #f8f9fa;
      border-right: 1px solid #e9ecef;
      transition: transform 0.3s ease;
    }

    .sidenav.mobile-hidden {
      transform: translateX(-100%);
      position: fixed;
      z-index: 1000;
      height: 100vh;
    }

    .sidenav-content {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .user-section {
      padding: 20px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .user-avatar {
      font-size: 2.5rem;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
    }

    .user-info {
      flex: 1;
    }

    .user-name {
      margin: 0;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .user-status {
      margin: 4px 0 0 0;
      font-size: 0.85rem;
      opacity: 0.8;
    }

    .divider {
      border: none;
      border-top: 1px solid #e9ecef;
      margin: 0;
    }

    .nav-list {
      flex: 1;
      padding: 8px 0;
    }

    .nav-header {
      color: #666;
      font-weight: 600;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 16px 16px 8px 16px;
      padding: 0;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      margin: 2px 8px;
      border-radius: 8px;
      text-decoration: none;
      color: #333;
      transition: background-color 0.2s ease;
    }

    .nav-item:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    .nav-item.active-link {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .nav-icon {
      font-size: 1.2rem;
      width: 20px;
      text-align: center;
    }

    .nav-label {
      font-weight: 500;
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      transition: margin-left 0.3s ease;
    }

    @media (max-width: 768px) {
      .sidenav {
        width: 260px;
        position: fixed;
        z-index: 1000;
        height: 100vh;
      }
      
      .main-content {
        margin-left: 0;
      }
      
      .user-section {
        padding: 16px 12px;
      }
    }

    @media (min-width: 769px) {
      .main-content.sidebar-open {
        margin-left: 0;
      }
    }
  `]
})
export class SidebarComponent implements OnInit {
  isMobile = false;
  sidebarOpen = false;

  navigationItems: NavigationItem[] = [
    { label: 'Home', route: '/', icon: 'home' },
    { label: 'Properties', route: '/properties', icon: 'business' },
    { label: 'Search', route: '/search', icon: 'search' },
    { label: 'Mortgage Calculator', route: '/mortgage-calculator', icon: 'calculate' },
    { label: 'Blog', route: '/blog', icon: 'article' },
    { label: 'About Us', route: '/about', icon: 'info' },
    { label: 'Contact', route: '/contact', icon: 'contact_mail' }
  ];

  propertyTypes: NavigationItem[] = [
    { label: 'Houses', route: '/properties?type=house', icon: 'house' },
    { label: 'Apartments', route: '/properties?type=apartment', icon: 'apartment' },
    { label: 'Plots', route: '/properties?type=plot', icon: 'landscape' }
  ];

  userActions: NavigationItem[] = [
    { label: 'Login', route: '/login', icon: 'login' },
    { label: 'Register', route: '/register', icon: 'person_add' },
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Favorites', route: '/favorites', icon: 'favorite' }
  ];

  ngOnInit() {
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile) {
      this.sidebarOpen = true;
    }
  }

  closeSidebarOnMobile() {
    if (this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  getIcon(iconName: string): string {
    const iconMap: { [key: string]: string } = {
      'home': '🏠',
      'business': '🏢',
      'search': '🔍',
      'calculate': '🧮',
      'article': '📰',
      'info': 'ℹ️',
      'contact_mail': '📧',
      'house': '🏠',
      'apartment': '🏢',
      'landscape': '🌄',
      'login': '🔐',
      'person_add': '👤➕',
      'dashboard': '📊',
      'favorite': '❤️'
    };
    return iconMap[iconName] || '•';
  }
}