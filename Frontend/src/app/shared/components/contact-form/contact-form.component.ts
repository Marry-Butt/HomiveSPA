import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
  propertyId?: number;
}

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="contact-form-container">
      <h3 *ngIf="title">{{ title }}</h3>
      
      <form (ngSubmit)="onSubmit()" #contactForm="ngForm" class="contact-form">
        <div class="form-group">
          <label for="name">Your Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            [(ngModel)]="formData.name"
            required
            class="form-control"
            placeholder="Enter your full name"
            [class.error]="nameError"
          />
          <div class="error-message" *ngIf="nameError">{{ nameError }}</div>
        </div>

        <div class="form-group">
          <label for="email">Email Address *</label>
          <input
            type="email"
            id="email"
            name="email"
            [(ngModel)]="formData.email"
            required
            email
            class="form-control"
            placeholder="Enter your email address"
            [class.error]="emailError"
          />
          <div class="error-message" *ngIf="emailError">{{ emailError }}</div>
        </div>

        <div class="form-group">
          <label for="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            [(ngModel)]="formData.phone"
            class="form-control"
            placeholder="Enter your phone number (optional)"
            [class.error]="phoneError"
          />
          <div class="error-message" *ngIf="phoneError">{{ phoneError }}</div>
        </div>

        <div class="form-group">
          <label for="message">Message *</label>
          <textarea
            id="message"
            name="message"
            [(ngModel)]="formData.message"
            required
            class="form-control"
            rows="5"
            placeholder="Enter your message or inquiry"
            [class.error]="messageError"
          ></textarea>
          <div class="error-message" *ngIf="messageError">{{ messageError }}</div>
        </div>

        <button
          type="submit"
          class="submit-button"
          [disabled]="!contactForm.valid || isSubmitting"
        >
          {{ isSubmitting ? 'Sending...' : 'Send Message' }}
        </button>
      </form>

      <!-- Success Message -->
      <div class="form-message success" *ngIf="successMessage">
        ✅ {{ successMessage }}
      </div>

      <!-- Error Message -->
      <div class="form-message error" *ngIf="errorMessage">
        ❌ {{ errorMessage }}
      </div>
    </div>
  `,
  styles: [`
    .contact-form-container {
      max-width: 600px;
      margin: 0 auto;
    }

    .contact-form h3 {
      margin-bottom: 24px;
      color: #333;
      font-size: 24px;
      font-weight: 600;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #555;
    }

    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.3s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 14px;
      margin-top: 4px;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 120px;
    }

    .submit-button {
      background: linear-gradient(135deg, #007bff, #0056b3);
      color: white;
      border: none;
      padding: 14px 32px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      width: 100%;
    }

    .submit-button:hover:not(:disabled) {
      background: linear-gradient(135deg, #0056b3, #004085);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
    }

    .submit-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .form-message {
      padding: 16px;
      border-radius: 8px;
      margin-top: 20px;
      font-weight: 500;
    }

    .form-message.success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .form-message.error {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .contact-form-container {
        padding: 0 16px;
      }

      .form-control {
        font-size: 16px; /* Prevents zoom on iOS */
        padding: 16px; /* Larger touch targets */
        min-height: 48px; /* Minimum touch target size */
      }

      .form-group {
        margin-bottom: 24px; /* More spacing on mobile */
      }

      .form-group label {
        font-size: 16px;
        margin-bottom: 12px;
      }

      textarea.form-control {
        min-height: 120px; /* Larger textarea on mobile */
        resize: none; /* Disable resize on mobile */
      }

      .submit-button {
        padding: 16px 32px;
        font-size: 18px;
        min-height: 56px; /* Larger button for easier tapping */
        border-radius: 12px;
      }

      /* Mobile-specific input types */
      input[type="email"] {
        -webkit-appearance: none;
        appearance: none;
      }

      input[type="tel"] {
        -webkit-appearance: none;
        appearance: none;
      }

      /* Improve focus states on mobile */
      .form-control:focus {
        border-width: 3px;
        transform: scale(1.02);
        transition: all 0.2s ease;
      }

      /* Better error message visibility on mobile */
      .error-message {
        font-size: 15px;
        margin-top: 8px;
        padding: 8px;
        background: rgba(220, 53, 69, 0.1);
        border-radius: 4px;
      }

      /* Optimize form messages for mobile */
      .form-message {
        font-size: 16px;
        padding: 20px;
        border-radius: 12px;
      }
    }

    @media (max-width: 480px) {
      .contact-form-container {
        padding: 0 12px;
      }

      .contact-form h3 {
        font-size: 20px;
        text-align: center;
      }

      .form-control {
        padding: 18px 16px;
      }

      .submit-button {
        width: 100%;
        padding: 18px;
        font-size: 18px;
        font-weight: 600;
      }
    }
  `]
})
export class ContactFormComponent {
  @Input() title: string = '';
  @Input() propertyId?: number;
  @Input() defaultMessage: string = '';
  @Output() formSubmitted = new EventEmitter<ContactFormData>();

  formData: ContactFormData = {
    name: '',
    email: '',
    phone: '',
    message: ''
  };

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  nameError = '';
  emailError = '';
  phoneError = '';
  messageError = '';

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    if (this.propertyId) {
      this.formData.propertyId = this.propertyId;
    }
    if (this.defaultMessage) {
      this.formData.message = this.defaultMessage;
    }
  }

  onSubmit() {
    if (this.validateForm()) {
      this.submitForm();
    }
  }

  private validateForm(): boolean {
    this.clearErrors();
    let isValid = true;

    // Name validation
    if (!this.formData.name.trim()) {
      this.nameError = 'Name is required';
      isValid = false;
    } else if (this.formData.name.length > 100) {
      this.nameError = 'Name cannot exceed 100 characters';
      isValid = false;
    }

    // Email validation
    if (!this.formData.email.trim()) {
      this.emailError = 'Email is required';
      isValid = false;
    } else if (!this.isValidEmail(this.formData.email)) {
      this.emailError = 'Please enter a valid email address';
      isValid = false;
    } else if (this.formData.email.length > 255) {
      this.emailError = 'Email cannot exceed 255 characters';
      isValid = false;
    }

    // Phone validation (optional)
    if (this.formData.phone && this.formData.phone.length > 20) {
      this.phoneError = 'Phone number cannot exceed 20 characters';
      isValid = false;
    }

    // Message validation
    if (!this.formData.message.trim()) {
      this.messageError = 'Message is required';
      isValid = false;
    } else if (this.formData.message.length > 2000) {
      this.messageError = 'Message cannot exceed 2000 characters';
      isValid = false;
    }

    return isValid;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private clearErrors() {
    this.nameError = '';
    this.emailError = '';
    this.phoneError = '';
    this.messageError = '';
    this.errorMessage = '';
  }

  private submitForm() {
    this.isSubmitting = true;
    this.clearErrors();

    const submitData = { ...this.formData };
    if (this.propertyId) {
      submitData.propertyId = this.propertyId;
    }

    this.apiService.submitContactForm(submitData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.successMessage = response.message || 'Your message has been sent successfully!';
          this.formSubmitted.emit(this.formData);
          this.resetForm();
        } else {
          this.errorMessage = response.message || 'Failed to send message. Please try again.';
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Contact form submission error:', error);
        this.errorMessage = 'An error occurred while sending your message. Please try again later.';
      }
    });
  }

  private resetForm() {
    this.formData = {
      name: '',
      email: '',
      phone: '',
      message: this.defaultMessage || ''
    };
    if (this.propertyId) {
      this.formData.propertyId = this.propertyId;
    }
  }
}