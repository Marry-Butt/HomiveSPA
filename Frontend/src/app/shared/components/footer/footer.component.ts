import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <!-- Main Footer Content -->
        <div class="footer-content">
          <!-- Company Info -->
          <div class="footer-section">
            <h3>HomiveSPA</h3>
            <p class="company-description">
              Your trusted partner in finding the perfect property. 
              We connect buyers and sellers with exceptional real estate opportunities.
            </p>
            <div class="social-links">
              <a href="#" aria-label="Facebook">📘</a>
              <a href="#" aria-label="Twitter">🐦</a>
              <a href="#" aria-label="LinkedIn">💼</a>
              <a href="#" aria-label="Instagram">📷</a>
            </div>
          </div>

          <!-- Quick Links -->
          <div class="footer-section">
            <h4>Quick Links</h4>
            <nav class="footer-nav">
              <a routerLink="/properties">Properties</a>
              <a routerLink="/search">Search</a>
              <a routerLink="/mortgage-calculator">Mortgage Calculator</a>
              <a routerLink="/blog">Blog</a>
              <a routerLink="/about">About Us</a>
            </nav>
          </div>

          <!-- Services -->
          <div class="footer-section">
            <h4>Services</h4>
            <nav class="footer-nav">
              <a routerLink="/properties?type=house">Houses</a>
              <a routerLink="/properties?type=apartment">Apartments</a>
              <a routerLink="/properties?type=plot">Plots</a>
              <a routerLink="/dashboard">Property Management</a>
              <a routerLink="/contact">Contact Agent</a>
            </nav>
          </div>

          <!-- Contact Info -->
          <div class="footer-section">
            <h4>Contact Info</h4>
            <div class="contact-info">
              <div class="contact-item">
                <span class="icon">📞</span>
                <span>+1 (555) 123-4567</span>
              </div>
              <div class="contact-item">
                <span class="icon">✉️</span>
                <span>info&#64;homivespa.com</span>
              </div>
              <div class="contact-item">
                <span class="icon">📍</span>
                <span>123 Real Estate Ave<br>Property City, PC 12345</span>
              </div>
            </div>
          </div>
        </div>

        <hr class="divider">

        <!-- Footer Bottom -->
        <div class="footer-bottom">
          <div class="copyright">
            <p>&copy; {{ currentYear }} HomiveSPA. All rights reserved.</p>
          </div>
          <div class="legal-links">
            <a routerLink="/privacy">Privacy Policy</a>
            <a routerLink="/terms">Terms of Service</a>
            <a routerLink="/cookies">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background-color: #2c3e50;
      color: #ecf0f1;
      margin-top: auto;
    }

    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 16px 20px;
    }

    .footer-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 32px;
      margin-bottom: 32px;
    }

    .footer-section h3 {
      color: #3498db;
      font-size: 1.5rem;
      margin-bottom: 16px;
      font-weight: 600;
    }

    .footer-section h4 {
      color: #ecf0f1;
      font-size: 1.1rem;
      margin-bottom: 16px;
      font-weight: 500;
    }

    .company-description {
      line-height: 1.6;
      margin-bottom: 20px;
      color: #bdc3c7;
    }

    .social-links {
      display: flex;
      gap: 8px;
    }

    .social-links a {
      color: #bdc3c7;
      text-decoration: none;
      font-size: 1.5rem;
      padding: 8px;
      border-radius: 4px;
      transition: color 0.3s ease;
    }

    .social-links a:hover {
      color: #3498db;
    }

    .footer-nav {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .footer-nav a {
      color: #bdc3c7;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .footer-nav a:hover {
      color: #3498db;
    }

    .contact-info {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .contact-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      color: #bdc3c7;
    }

    .contact-item .icon {
      color: #3498db;
      font-size: 1.2rem;
      margin-top: 2px;
    }

    .divider {
      border: none;
      border-top: 1px solid #34495e;
      margin: 0;
    }

    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 20px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .copyright p {
      margin: 0;
      color: #bdc3c7;
      font-size: 0.9rem;
    }

    .legal-links {
      display: flex;
      gap: 24px;
    }

    .legal-links a {
      color: #bdc3c7;
      text-decoration: none;
      font-size: 0.9rem;
      transition: color 0.3s ease;
    }

    .legal-links a:hover {
      color: #3498db;
    }

    @media (max-width: 768px) {
      .footer-container {
        padding: 32px 8px 16px;
      }

      .footer-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .footer-bottom {
        flex-direction: column;
        text-align: center;
      }

      .legal-links {
        flex-wrap: wrap;
        justify-content: center;
      }
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}