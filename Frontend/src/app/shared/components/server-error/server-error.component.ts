import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-server-error',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="server-error-container">
      <div class="server-error-content">
        <div class="error-icon">🔧</div>
        <h1 class="error-title">500</h1>
        <h2 class="error-subtitle">Server Error</h2>
        <p class="error-message">
          We're experiencing technical difficulties. Our team has been notified and is working to resolve the issue.
        </p>
        <div class="error-details">
          <p>Please try again in a few minutes. If the problem persists, contact our support team.</p>
        </div>
        <div class="error-actions">
          <button class="btn btn-primary" (click)="refreshPage()">
            🔄 Try Again
          </button>
          <a class="btn btn-secondary" routerLink="/">
            🏠 Go Home
          </a>
          <a class="btn btn-tertiary" routerLink="/contact">
            📧 Contact Support
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .server-error-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80vh;
      padding: 20px;
      text-align: center;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .server-error-content {
      max-width: 600px;
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    }

    .error-icon {
      font-size: 80px;
      margin-bottom: 20px;
    }

    .error-title {
      font-size: 6rem;
      font-weight: 700;
      color: #e53e3e;
      margin: 0;
      line-height: 1;
    }

    .error-subtitle {
      font-size: 2rem;
      font-weight: 600;
      color: #666;
      margin: 10px 0 20px 0;
    }

    .error-message {
      font-size: 1.1rem;
      color: #555;
      margin-bottom: 20px;
      line-height: 1.6;
    }

    .error-details {
      background: #f8f9fa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 30px;
      border-left: 4px solid #e53e3e;
    }

    .error-details p {
      margin: 0;
      color: #666;
      font-size: 0.95rem;
    }

    .error-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-block;
      padding: 12px 20px;
      font-weight: 600;
      text-decoration: none;
      border-radius: 6px;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
      font-size: 14px;
    }

    .btn-primary {
      background-color: #667eea;
      color: white;
    }

    .btn-primary:hover {
      background-color: #5a6fd8;
      transform: translateY(-1px);
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: #333;
      border: 1px solid #ddd;
    }

    .btn-secondary:hover {
      background-color: #e9ecef;
      transform: translateY(-1px);
    }

    .btn-tertiary {
      background-color: transparent;
      color: #667eea;
      border: 1px solid #667eea;
    }

    .btn-tertiary:hover {
      background-color: #667eea;
      color: white;
      transform: translateY(-1px);
    }

    @media (max-width: 480px) {
      .server-error-content {
        padding: 30px 20px;
      }

      .error-title {
        font-size: 4rem;
      }

      .error-subtitle {
        font-size: 1.5rem;
      }

      .error-actions {
        flex-direction: column;
        align-items: center;
      }

      .error-actions .btn {
        width: 100%;
        max-width: 250px;
      }
    }
  `]
})
export class ServerErrorComponent {
  refreshPage(): void {
    window.location.reload();
  }
}