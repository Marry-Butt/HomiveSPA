import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { LoadingSpinnerComponent } from './shared/components/loading-spinner/loading-spinner.component';
import { ToastNotificationsComponent } from './shared/components/toast-notifications/toast-notifications.component';
import { ApiService } from './services/api.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    CommonModule,
    HeaderComponent,
    FooterComponent,
    SidebarComponent,
    LoadingSpinnerComponent,
    ToastNotificationsComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('HomiveSPA');
  protected readonly apiStatus = signal<string>('Testing API connection...');

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.testApiConnection();
  }

  private testApiConnection() {
    this.apiService.testConnection().subscribe({
      next: (response) => {
        this.apiStatus.set(`API Connected: ${response.message}`);
        this.notificationService.showSuccess('Successfully connected to server');
      },
      error: (error) => {
        this.apiStatus.set(`API Connection Failed: ${error.message}`);
        this.notificationService.showError('Failed to connect to server. Some features may not work properly.');
      }
    });
  }
}
