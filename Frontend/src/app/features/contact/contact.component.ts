import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactFormComponent, ContactFormData } from '../../shared/components/contact-form/contact-form.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ContactFormComponent],
  template: `
    <div class="contact-page">
      <div class="contact-header">
        <h1>Contact HomiveSPA</h1>
        <p class="header-subtitle">Get in touch with our real estate experts</p>
      </div>

      <div class="contact-content">
        <div class="contact-info-section">
          <div class="agency-info">
            <h2>Agency Information</h2>
            
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon">📍</div>
                <div class="info-details">
                  <h3>Office Address</h3>
                  <p>123 Real Estate Avenue<br>
                     Business District, City 12345<br>
                     United States</p>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">📞</div>
                <div class="info-details">
                  <h3>Phone</h3>
                  <p><a href="tel:+1234567890">+1 (234) 567-8900</a></p>
                  <p class="hours">Mon-Fri: 9:00 AM - 6:00 PM<br>
                     Sat: 10:00 AM - 4:00 PM</p>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">✉️</div>
                <div class="info-details">
                  <h3>Email</h3>
                  <p><a href="mailto:info@homivespa.com">info@homivespa.com</a></p>
                  <p><a href="mailto:support@homivespa.com">support@homivespa.com</a></p>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">🌐</div>
                <div class="info-details">
                  <h3>Social Media</h3>
                  <p>
                    <a href="#" class="social-link">Facebook</a> |
                    <a href="#" class="social-link">Twitter</a> |
                    <a href="#" class="social-link">LinkedIn</a>
                  </p>
                </div>
              </div>
            </div>

            <div class="about-section">
              <h3>About HomiveSPA</h3>
              <p>
                HomiveSPA is your trusted partner in real estate. With over 10 years of experience 
                in the industry, we specialize in helping clients find their perfect home or investment 
                property. Our team of dedicated professionals is committed to providing exceptional 
                service and expert guidance throughout your real estate journey.
              </p>
              <p>
                Whether you're buying, selling, or renting, we're here to make your real estate 
                experience smooth and successful. Contact us today to discuss your property needs.
              </p>
            </div>
          </div>
        </div>

        <div class="contact-form-section">
          <app-contact-form
            title="Send Us a Message"
            defaultMessage="Hello, I would like to inquire about your real estate services. Please contact me at your earliest convenience."
            (formSubmitted)="onFormSubmitted($event)">
          </app-contact-form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .contact-page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .contact-header {
      text-align: center;
      margin-bottom: 60px;
    }

    .contact-header h1 {
      font-size: 48px;
      font-weight: 700;
      color: #333;
      margin-bottom: 16px;
    }

    .header-subtitle {
      font-size: 20px;
      color: #666;
      margin: 0;
    }

    .contact-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: start;
    }

    .agency-info h2 {
      font-size: 32px;
      font-weight: 600;
      color: #333;
      margin-bottom: 32px;
    }

    .info-grid {
      display: grid;
      gap: 32px;
      margin-bottom: 40px;
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .info-icon {
      font-size: 24px;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .info-details h3 {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin: 0 0 8px 0;
    }

    .info-details p {
      margin: 0;
      color: #666;
      line-height: 1.6;
    }

    .info-details a {
      color: #007bff;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .info-details a:hover {
      color: #0056b3;
      text-decoration: underline;
    }

    .hours {
      font-size: 14px;
      color: #888;
      margin-top: 4px !important;
    }

    .social-link {
      margin: 0 4px;
    }

    .about-section {
      background: #f8f9fa;
      padding: 32px;
      border-radius: 12px;
      border-left: 4px solid #007bff;
    }

    .about-section h3 {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin: 0 0 20px 0;
    }

    .about-section p {
      color: #666;
      line-height: 1.7;
      margin: 0 0 16px 0;
    }

    .about-section p:last-child {
      margin-bottom: 0;
    }

    .contact-form-section {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      height: fit-content;
    }

    @media (max-width: 968px) {
      .contact-content {
        grid-template-columns: 1fr;
        gap: 40px;
      }

      .contact-header h1 {
        font-size: 36px;
      }

      .contact-form-section {
        padding: 24px;
      }

      .about-section {
        padding: 24px;
      }
    }

    @media (max-width: 768px) {
      .contact-page {
        padding: 20px 16px;
      }

      .contact-header {
        margin-bottom: 40px;
      }

      .contact-header h1 {
        font-size: 28px;
      }

      .header-subtitle {
        font-size: 16px;
      }

      .agency-info h2 {
        font-size: 24px;
      }

      .info-grid {
        gap: 24px;
      }

      .about-section h3 {
        font-size: 20px;
      }
    }
  `]
})
export class ContactComponent {
  onFormSubmitted(formData: ContactFormData): void {
    console.log('Contact form submitted:', formData);
    // Additional handling can be added here if needed
  }
}