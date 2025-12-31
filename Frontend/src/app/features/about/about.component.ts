import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="about-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h1>About HomiveSPA</h1>
          <p class="hero-subtitle">Your trusted partner in real estate excellence</p>
        </div>
      </section>

      <!-- Mission Section -->
      <section class="mission-section">
        <div class="content-wrapper">
          <h2>Our Mission</h2>
          <p class="mission-text">
            At HomiveSPA, we believe that finding the perfect home should be an exciting journey, not a stressful ordeal. 
            Our mission is to revolutionize the real estate experience by providing innovative technology, personalized service, 
            and unmatched expertise to help you make informed decisions about one of life's most important investments.
          </p>
        </div>
      </section>

      <!-- Values Section -->
      <section class="values-section">
        <div class="content-wrapper">
          <h2>Our Values</h2>
          <div class="values-grid">
            <div class="value-card">
              <div class="value-icon">🏠</div>
              <h3>Integrity</h3>
              <p>We conduct business with honesty, transparency, and ethical practices in every transaction.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">💡</div>
              <h3>Innovation</h3>
              <p>We leverage cutting-edge technology to provide the best possible experience for our clients.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">🤝</div>
              <h3>Excellence</h3>
              <p>We strive for excellence in every aspect of our service, from property listings to customer support.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">🌟</div>
              <h3>Trust</h3>
              <p>We build lasting relationships based on trust, reliability, and consistent results.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Team Section -->
      <section class="team-section">
        <div class="content-wrapper">
          <h2>Meet Our Team</h2>
          <div class="team-grid">
            <div class="team-member">
              <div class="member-photo">
                <div class="placeholder-photo">JS</div>
              </div>
              <h3>John Smith</h3>
              <p class="member-title">Founder & CEO</p>
              <p class="member-bio">
                With over 15 years in real estate, John founded HomiveSPA to bring innovation 
                and transparency to the property market.
              </p>
            </div>
            <div class="team-member">
              <div class="member-photo">
                <div class="placeholder-photo">MJ</div>
              </div>
              <h3>Maria Johnson</h3>
              <p class="member-title">Head of Operations</p>
              <p class="member-bio">
                Maria ensures our platform runs smoothly and our clients receive exceptional 
                service throughout their property journey.
              </p>
            </div>
            <div class="team-member">
              <div class="member-photo">
                <div class="placeholder-photo">DB</div>
              </div>
              <h3>David Brown</h3>
              <p class="member-title">Technology Director</p>
              <p class="member-bio">
                David leads our tech team in developing innovative solutions that make 
                property searching and management effortless.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Services Section -->
      <section class="services-section">
        <div class="content-wrapper">
          <h2>What We Offer</h2>
          <div class="services-grid">
            <div class="service-item">
              <h3>Property Listings</h3>
              <p>Comprehensive property database with detailed information, high-quality photos, and virtual tours.</p>
            </div>
            <div class="service-item">
              <h3>Advanced Search</h3>
              <p>Powerful search and filtering tools to help you find properties that match your exact criteria.</p>
            </div>
            <div class="service-item">
              <h3>Market Insights</h3>
              <p>Expert analysis and market trends to help you make informed investment decisions.</p>
            </div>
            <div class="service-item">
              <h3>Professional Support</h3>
              <p>Dedicated support team to assist you throughout your property buying or selling journey.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Contact Section -->
      <section class="contact-section">
        <div class="content-wrapper">
          <h2>Get In Touch</h2>
          <div class="contact-info">
            <div class="contact-item">
              <h3>📧 Email</h3>
              <p>info@homivespa.com</p>
            </div>
            <div class="contact-item">
              <h3>📞 Phone</h3>
              <p>+1 (555) 123-4567</p>
            </div>
            <div class="contact-item">
              <h3>📍 Address</h3>
              <p>123 Real Estate Ave<br>Property City, PC 12345</p>
            </div>
          </div>
          <div class="cta-section">
            <p>Ready to find your dream home?</p>
            <button class="cta-button" [routerLink]="['/properties']">Browse Properties</button>
            <button class="cta-button secondary" [routerLink]="['/contact']">Contact Us</button>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .about-container {
      min-height: 100vh;
    }

    .hero-section {
      background: linear-gradient(135deg, #3498db 0%, #2c3e50 100%);
      color: white;
      padding: 100px 20px;
      text-align: center;
    }

    .hero-content h1 {
      font-size: 3.5em;
      margin-bottom: 20px;
      font-weight: 300;
    }

    .hero-subtitle {
      font-size: 1.3em;
      opacity: 0.9;
    }

    .content-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    section {
      padding: 80px 0;
    }

    section h2 {
      text-align: center;
      font-size: 2.5em;
      color: #2c3e50;
      margin-bottom: 50px;
    }

    .mission-section {
      background: #f8f9fa;
    }

    .mission-text {
      font-size: 1.2em;
      line-height: 1.8;
      color: #2c3e50;
      text-align: center;
      max-width: 800px;
      margin: 0 auto;
    }

    .values-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 30px;
      margin-top: 50px;
    }

    .value-card {
      background: white;
      padding: 40px 30px;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      text-align: center;
      transition: transform 0.3s ease;
    }

    .value-card:hover {
      transform: translateY(-5px);
    }

    .value-icon {
      font-size: 3em;
      margin-bottom: 20px;
    }

    .value-card h3 {
      color: #2c3e50;
      margin-bottom: 15px;
    }

    .value-card p {
      color: #7f8c8d;
      line-height: 1.6;
    }

    .team-section {
      background: #f8f9fa;
    }

    .team-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 40px;
      margin-top: 50px;
    }

    .team-member {
      background: white;
      padding: 40px 30px;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      text-align: center;
    }

    .member-photo {
      width: 120px;
      height: 120px;
      margin: 0 auto 20px;
      border-radius: 50%;
      overflow: hidden;
      background: #3498db;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .placeholder-photo {
      color: white;
      font-size: 2em;
      font-weight: bold;
    }

    .team-member h3 {
      color: #2c3e50;
      margin-bottom: 5px;
    }

    .member-title {
      color: #3498db;
      font-weight: 600;
      margin-bottom: 15px;
    }

    .member-bio {
      color: #7f8c8d;
      line-height: 1.6;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 30px;
      margin-top: 50px;
    }

    .service-item {
      padding: 30px;
      border-left: 4px solid #3498db;
      background: #f8f9fa;
    }

    .service-item h3 {
      color: #2c3e50;
      margin-bottom: 15px;
    }

    .service-item p {
      color: #7f8c8d;
      line-height: 1.6;
    }

    .contact-section {
      background: #2c3e50;
      color: white;
    }

    .contact-section h2 {
      color: white;
    }

    .contact-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 40px;
      margin-bottom: 50px;
    }

    .contact-item {
      text-align: center;
    }

    .contact-item h3 {
      margin-bottom: 15px;
      font-size: 1.2em;
    }

    .contact-item p {
      opacity: 0.9;
      line-height: 1.6;
    }

    .cta-section {
      text-align: center;
      padding-top: 40px;
      border-top: 1px solid rgba(255, 255, 255, 0.2);
    }

    .cta-section p {
      font-size: 1.2em;
      margin-bottom: 30px;
    }

    .cta-button {
      padding: 15px 30px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      margin: 0 10px;
      font-size: 1.1em;
      font-weight: 500;
      transition: background 0.3s ease;
    }

    .cta-button:hover {
      background: #2980b9;
    }

    .cta-button.secondary {
      background: transparent;
      border: 2px solid #3498db;
    }

    .cta-button.secondary:hover {
      background: #3498db;
    }

    @media (max-width: 768px) {
      .hero-content h1 {
        font-size: 2.5em;
      }

      .hero-subtitle {
        font-size: 1.1em;
      }

      section {
        padding: 60px 0;
      }

      section h2 {
        font-size: 2em;
      }

      .values-grid,
      .team-grid,
      .services-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .contact-info {
        grid-template-columns: 1fr;
        gap: 30px;
      }

      .cta-button {
        display: block;
        margin: 10px auto;
        width: 200px;
      }
    }
  `]
})
export class AboutComponent {}