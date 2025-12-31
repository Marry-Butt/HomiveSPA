import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your account information and preferences</p>
      </div>

      <div class="profile-content" *ngIf="currentUser">
        <div class="profile-card">
          <h2>Account Information</h2>
          
          <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="profile-form">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  formControlName="firstName"
                  class="form-control"
                  [class.error]="isFieldInvalid('firstName')"
                />
                <div class="error-message" *ngIf="isFieldInvalid('firstName')">
                  <span *ngIf="profileForm.get('firstName')?.errors?.['required']">First name is required</span>
                  <span *ngIf="profileForm.get('firstName')?.errors?.['minlength']">First name must be at least 2 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label for="lastName">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  formControlName="lastName"
                  class="form-control"
                  [class.error]="isFieldInvalid('lastName')"
                />
                <div class="error-message" *ngIf="isFieldInvalid('lastName')">
                  <span *ngIf="profileForm.get('lastName')?.errors?.['required']">Last name is required</span>
                  <span *ngIf="profileForm.get('lastName')?.errors?.['minlength']">Last name must be at least 2 characters</span>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email Address</label>
              <input
                type="email"
                id="email"
                formControlName="email"
                class="form-control"
                [class.error]="isFieldInvalid('email')"
              />
              <div class="error-message" *ngIf="isFieldInvalid('email')">
                <span *ngIf="profileForm.get('email')?.errors?.['required']">Email is required</span>
                <span *ngIf="profileForm.get('email')?.errors?.['email']">Please enter a valid email</span>
              </div>
            </div>

            <div class="success-message" *ngIf="updateSuccess">
              Profile updated successfully!
            </div>

            <div class="error-message" *ngIf="updateError">
              {{ updateError }}
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="btn-primary"
                [disabled]="profileForm.invalid || isLoading || !hasChanges()"
              >
                <span *ngIf="isLoading">Updating...</span>
                <span *ngIf="!isLoading">Update Profile</span>
              </button>
              
              <button
                type="button"
                class="btn-secondary"
                (click)="resetForm()"
                [disabled]="isLoading"
              >
                Reset Changes
              </button>
            </div>
          </form>
        </div>

        <div class="account-info">
          <h2>Account Details</h2>
          <div class="info-item">
            <label>User ID:</label>
            <span>{{ currentUser.id }}</span>
          </div>
          <div class="info-item">
            <label>Member Since:</label>
            <span>{{ getMemberSince() }}</span>
          </div>
          <div class="info-item">
            <label>Account Status:</label>
            <span class="status-active">Active</span>
          </div>
        </div>

        <div class="danger-zone">
          <h2>Account Actions</h2>
          <p>Manage your account settings and data</p>
          <div class="danger-actions">
            <button class="btn-danger" (click)="logout()">
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="!currentUser">
        <p>Loading profile...</p>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }

    .profile-header {
      margin-bottom: 30px;
    }

    .profile-header h1 {
      color: #333;
      margin-bottom: 8px;
    }

    .profile-header p {
      color: #666;
    }

    .profile-content {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }

    .profile-card,
    .account-info,
    .danger-zone {
      background: white;
      padding: 30px;
      border-radius: 12px;
      border: 1px solid #e1e5e9;
    }

    .profile-card h2,
    .account-info h2,
    .danger-zone h2 {
      color: #333;
      margin-bottom: 20px;
      font-size: 1.3rem;
    }

    .profile-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    label {
      font-weight: 500;
      color: #333;
      font-size: 0.9rem;
    }

    .form-control {
      padding: 12px 16px;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.2s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
    }

    .form-control.error {
      border-color: #ff6b6b;
    }

    .error-message {
      color: #ff6b6b;
      font-size: 0.85rem;
      margin-top: 4px;
    }

    .success-message {
      color: #28a745;
      font-size: 0.9rem;
      padding: 10px;
      background: #d4edda;
      border: 1px solid #c3e6cb;
      border-radius: 4px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 10px;
    }

    .btn-primary,
    .btn-secondary,
    .btn-danger {
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      font-size: 1rem;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #5a6fd8;
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: white;
      color: #667eea;
      border: 2px solid #667eea;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #667eea;
      color: white;
    }

    .btn-danger {
      background: #ff6b6b;
      color: white;
    }

    .btn-danger:hover {
      background: #ff5252;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-item:last-child {
      border-bottom: none;
    }

    .info-item label {
      font-weight: 500;
      color: #666;
    }

    .status-active {
      color: #28a745;
      font-weight: 500;
    }

    .danger-zone {
      border-color: #ff6b6b;
    }

    .danger-zone h2 {
      color: #ff6b6b;
    }

    .danger-actions {
      margin-top: 15px;
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    @media (max-width: 600px) {
      .form-row {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentUser: User | null = null;
  isLoading = false;
  updateSuccess = false;
  updateError = '';
  private originalFormValue: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        });
        this.originalFormValue = this.profileForm.value;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  hasChanges(): boolean {
    return JSON.stringify(this.profileForm.value) !== JSON.stringify(this.originalFormValue);
  }

  resetForm(): void {
    this.profileForm.patchValue(this.originalFormValue);
    this.updateSuccess = false;
    this.updateError = '';
  }

  onSubmit(): void {
    if (this.profileForm.valid && this.hasChanges()) {
      this.isLoading = true;
      this.updateSuccess = false;
      this.updateError = '';

      // Simulate API call for profile update
      setTimeout(() => {
        // In a real app, this would be an HTTP request to update the profile
        console.log('Profile update:', this.profileForm.value);
        
        // Update the current user data (in a real app, this would come from the API response)
        if (this.currentUser) {
          const updatedUser: User = {
            ...this.currentUser,
            firstName: this.profileForm.value.firstName,
            lastName: this.profileForm.value.lastName,
            email: this.profileForm.value.email
          };
          
          // Update localStorage and current user
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          this.originalFormValue = this.profileForm.value;
        }

        this.updateSuccess = true;
        this.isLoading = false;

        // Clear success message after 3 seconds
        setTimeout(() => {
          this.updateSuccess = false;
        }, 3000);
      }, 1000);
    }
  }

  getMemberSince(): string {
    // In a real app, this would come from the user data
    return new Date().toLocaleDateString();
  }

  logout(): void {
    this.authService.logout();
  }
}