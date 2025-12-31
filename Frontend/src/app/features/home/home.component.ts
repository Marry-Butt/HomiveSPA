import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="home-container">
      <!-- Modern Hero Section -->
      <section class="hero-section">
        <div class="hero-background">
          <div class="hero-overlay"></div>
        </div>
        <div class="hero-content">
          <div class="hero-badge">
            <span class="badge-text">🏆 #1 Real Estate Platform</span>
          </div>
          <h1 class="hero-title">
            Find Your Perfect
            <span class="highlight-text">Dream Home</span>
          </h1>
          <p class="hero-subtitle">
            Discover exceptional properties with our advanced search technology. 
            From luxury homes to cozy apartments, your perfect space awaits.
          </p>
          <div class="hero-stats">
            <div class="stat-item">
              <span class="stat-number">10K+</span>
              <span class="stat-label">Properties</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-number">5K+</span>
              <span class="stat-label">Happy Clients</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-number">50+</span>
              <span class="stat-label">Cities</span>
            </div>
          </div>
          <div class="hero-actions">
            <a routerLink="/search" class="btn btn-primary cta-button">
              <span class="btn-icon">🔍</span>
              <span>Start Your Search</span>
            </a>
            <a routerLink="/properties" class="btn btn-secondary secondary-button">
              <span class="btn-icon">🏠</span>
              <span>Browse Properties</span>
            </a>
          </div>
          <div class="hero-features">
            <div class="feature-pill">
              <span class="pill-icon">✨</span>
              <span>AI-Powered Search</span>
            </div>
            <div class="feature-pill">
              <span class="pill-icon">🗺️</span>
              <span>Interactive Maps</span>
            </div>
            <div class="feature-pill">
              <span class="pill-icon">📱</span>
              <span>Mobile First</span>
            </div>
          </div>
        </div>
        <div class="hero-scroll-indicator">
          <div class="scroll-arrow">↓</div>
          <span class="scroll-text">Explore More</span>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="container">
          <h2 class="section-title">Why Choose HomiveSPA?</h2>
          <div class="features-grid">
            <div class="feature-card">
              <div class="feature-content">
                <div class="feature-icon">🔍</div>
                <h3>Advanced Search</h3>
                <p>Find properties with powerful filters for location, price, type, and more.</p>
              </div>
            </div>

            <div class="feature-card">
              <div class="feature-content">
                <div class="feature-icon">🗺️</div>
                <h3>Interactive Maps</h3>
                <p>Explore property locations with integrated Google Maps and neighborhood insights.</p>
              </div>
            </div>

            <div class="feature-card">
              <div class="feature-content">
                <div class="feature-icon">🧮</div>
                <h3>Mortgage Calculator</h3>
                <p>Estimate your monthly payments and plan your property investment.</p>
              </div>
            </div>

            <div class="feature-card">
              <div class="feature-content">
                <div class="feature-icon">📱</div>
                <h3>Mobile Friendly</h3>
                <p>Access all features seamlessly across desktop, tablet, and mobile devices.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Quick Actions Section -->
      <section class="quick-actions-section">
        <div class="container">
          <h2 class="section-title">What are you looking for?</h2>
          <div class="actions-grid">
            <a routerLink="/properties/buy" class="btn btn-primary action-button">
              <div class="action-icon">🏠</div>
              <span>Buy Property</span>
            </a>
            <a routerLink="/properties/sell" class="btn btn-secondary action-button">
              <div class="action-icon">💰</div>
              <span>Sell Property</span>
            </a>
            <a routerLink="/properties/rent" class="btn btn-accent action-button">
              <div class="action-icon">🔑</div>
              <span>Rent Property</span>
            </a>
            <a routerLink="/properties/add" class="btn btn-success action-button">
              <div class="action-icon">➕</div>
              <span>Add Listing</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      min-height: 100vh;
    }

    .hero-section {
      position: relative;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: white;
      text-align: center;
      overflow: hidden;
    }

    .hero-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
      z-index: -2;
    }

    .hero-background::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      animation: float 20s ease-in-out infinite;
    }

    .hero-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.1);
      z-index: -1;
    }

    .hero-content {
      max-width: 900px;
      margin: 0 auto;
      padding: 0 20px;
      z-index: 1;
    }

    .hero-badge {
      display: inline-block;
      margin-bottom: 24px;
      animation: fadeInUp 0.8s ease-out;
    }

    .badge-text {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 8px 20px;
      border-radius: 50px;
      font-size: 0.9rem;
      font-weight: 500;
      letter-spacing: 0.5px;
    }

    .hero-title {
      font-size: 4rem;
      font-weight: 800;
      margin-bottom: 24px;
      line-height: 1.1;
      letter-spacing: -0.02em;
      animation: fadeInUp 0.8s ease-out 0.2s both;
    }

    .highlight-text {
      background: linear-gradient(45deg, #ff6b35, #f093fb);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      position: relative;
    }

    .hero-subtitle {
      font-size: 1.3rem;
      margin-bottom: 32px;
      opacity: 0.9;
      line-height: 1.6;
      font-weight: 400;
      max-width: 600px;
      margin-left: auto;
      margin-right: auto;
      animation: fadeInUp 0.8s ease-out 0.4s both;
    }

    .hero-stats {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 24px;
      margin-bottom: 40px;
      animation: fadeInUp 0.8s ease-out 0.6s both;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 0.9rem;
      opacity: 0.8;
      font-weight: 500;
    }

    .stat-divider {
      width: 1px;
      height: 40px;
      background: rgba(255, 255, 255, 0.3);
    }

    .hero-actions {
      display: flex;
      gap: 20px;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 40px;
      animation: fadeInUp 0.8s ease-out 0.8s both;
    }

    .hero-features {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
      animation: fadeInUp 0.8s ease-out 1s both;
    }

    .feature-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 8px 16px;
      border-radius: 25px;
      font-size: 0.9rem;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .feature-pill:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
    }

    .pill-icon {
      font-size: 1rem;
    }

    .hero-scroll-indicator {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      opacity: 0.7;
      animation: bounce 2s infinite;
    }

    .scroll-arrow {
      font-size: 1.5rem;
      animation: bounce 2s infinite;
    }

    .scroll-text {
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.5px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 16px 32px;
      font-size: 1.1rem;
      font-weight: 600;
      text-decoration: none;
      border-radius: 12px;
      transition: all 0.3s ease;
      border: 2px solid transparent;
      position: relative;
      overflow: hidden;
      backdrop-filter: blur(10px);
    }

    .btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .btn:hover::before {
      left: 100%;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    .btn-primary:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 35px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.3);
      backdrop-filter: blur(10px);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-3px);
    }

    .btn-icon {
      font-size: 1.2rem;
    }

    .btn-accent {
      background-color: #ff6b35;
      color: white;
    }

    .btn-accent:hover {
      background-color: #e55a2b;
    }

    .btn-success {
      background-color: #10b981;
      color: white;
    }

    .btn-success:hover {
      background-color: #059669;
    }

    .features-section, .quick-actions-section {
      padding: 80px 20px;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .section-title {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 600;
      margin-bottom: 50px;
      color: #333;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 30px;
    }

    .feature-card {
      text-align: center;
      padding: 20px;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }

    .feature-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #667eea;
      margin-bottom: 16px;
    }

    .feature-card h3 {
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 12px;
      color: #333;
    }

    .feature-card p {
      color: #666;
      line-height: 1.6;
    }

    .quick-actions-section {
      background-color: #f8f9fa;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      max-width: 800px;
      margin: 0 auto;
    }

    .action-button {
      padding: 20px;
      height: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 1rem;
      font-weight: 600;
    }

    .action-button mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    /* Animations */
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% {
        transform: translateY(0) translateX(-50%);
      }
      40% {
        transform: translateY(-10px) translateX(-50%);
      }
      60% {
        transform: translateY(-5px) translateX(-50%);
      }
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-20px);
      }
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .hero-title {
        font-size: 3rem;
      }

      .hero-subtitle {
        font-size: 1.1rem;
      }

      .hero-stats {
        gap: 16px;
      }

      .stat-number {
        font-size: 1.5rem;
      }

      .hero-actions {
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }

      .btn {
        width: 100%;
        max-width: 280px;
        justify-content: center;
      }

      .hero-features {
        gap: 12px;
      }

      .feature-pill {
        font-size: 0.8rem;
        padding: 6px 12px;
      }

      .section-title {
        font-size: 2rem;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 480px) {
      .hero-section {
        min-height: 90vh;
        padding: 0 16px;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .hero-stats {
        flex-direction: column;
        gap: 16px;
      }

      .stat-divider {
        width: 40px;
        height: 1px;
      }

      .hero-features {
        flex-direction: column;
        align-items: center;
      }

      .features-section, .quick-actions-section {
        padding: 60px 16px;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class HomeComponent {}