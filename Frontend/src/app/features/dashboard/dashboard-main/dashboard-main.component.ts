import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../../services/auth.service';

@Component({
  selector: 'app-dashboard-main',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>Welcome back, {{ currentUser?.firstName }}!</h1>
        <p class="subtitle">Manage your properties and account from your dashboard</p>
      </div>

      <div class="dashboard-grid">
        <div class="dashboard-card" routerLink="/dashboard/properties">
          <div class="card-icon">🏠</div>
          <h3>My Properties</h3>
          <p>View and manage your property listings</p>
          <div class="card-action">Manage Properties →</div>
        </div>

        <div class="dashboard-card" routerLink="/favorites">
          <div class="card-icon">❤️</div>
          <h3>Saved Favorites</h3>
          <p>Properties you've saved for later</p>
          <div class="card-action">View Favorites →</div>
        </div>

        <div class="dashboard-card" routerLink="/dashboard/profile">
          <div class="card-icon">👤</div>
          <h3>Profile Settings</h3>
          <p>Update your account information</p>
          <div class="card-action">Edit Profile →</div>
        </div>

        <div class="dashboard-card" routerLink="/properties">
          <div class="card-icon">🔍</div>
          <h3>Browse Properties</h3>
          <p>Discover new properties on the market</p>
          <div class="card-action">Start Browsing →</div>
        </div>
      </div>

      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="action-buttons">
          <button class="btn-primary" routerLink="/dashboard/property-form">
            + Add New Property
          </button>
          <button class="btn-secondary" routerLink="/properties">
            Browse All Properties
          </button>
          <button class="btn-secondary" (click)="logout()">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      margin-bottom: 40px;
      text-align: center;
    }

    .dashboard-header h1 {
      color: #333;
      margin-bottom: 8px;
      font-size: 2.5rem;
    }

    .subtitle {
      color: #666;
      font-size: 1.1rem;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }

    .dashboard-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      border: 1px solid #e1e5e9;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
      color: inherit;
    }

    .dashboard-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      border-color: #667eea;
    }

    .card-icon {
      font-size: 2.5rem;
      margin-bottom: 16px;
    }

    .dashboard-card h3 {
      color: #333;
      margin-bottom: 8px;
      font-size: 1.3rem;
    }

    .dashboard-card p {
      color: #666;
      margin-bottom: 16px;
      line-height: 1.5;
    }

    .card-action {
      color: #667eea;
      font-weight: 500;
      font-size: 0.9rem;
    }

    .quick-actions {
      background: #f8f9fa;
      padding: 30px;
      border-radius: 12px;
      text-align: center;
    }

    .quick-actions h2 {
      color: #333;
      margin-bottom: 20px;
    }

    .action-buttons {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .btn-primary,
    .btn-secondary {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      border: none;
      font-size: 1rem;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background: #5a6fd8;
    }

    .btn-secondary {
      background: white;
      color: #667eea;
      border: 2px solid #667eea;
    }

    .btn-secondary:hover {
      background: #667eea;
      color: white;
    }

    @media (max-width: 768px) {
      .dashboard-header h1 {
        font-size: 2rem;
      }

      .dashboard-grid {
        grid-template-columns: 1fr;
      }

      .action-buttons {
        flex-direction: column;
        align-items: center;
      }

      .btn-primary,
      .btn-secondary {
        width: 100%;
        max-width: 300px;
      }
    }
  `]
})
export class DashboardMainComponent implements OnInit {
  currentUser: User | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
  }
}