import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService, Notification } from '../../../services/notification.service';

@Component({
  selector: 'app-toast-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div 
        *ngFor="let notification of notifications; trackBy: trackByFn"
        class="toast"
        [ngClass]="'toast-' + notification.type"
      >
        <div class="toast-content">
          <div class="toast-icon">
            <span [innerHTML]="getIcon(notification.type)"></span>
          </div>
          <div class="toast-message">{{ notification.message }}</div>
          <div class="toast-actions">
            <button 
              *ngIf="hasRetryCallback(notification)"
              class="toast-retry"
              (click)="retryAction(notification)"
              aria-label="Retry action"
            >
              🔄
            </button>
            <button 
              class="toast-close"
              (click)="removeNotification(notification.id)"
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        </div>
        <div 
          *ngIf="!notification.persistent && notification.duration"
          class="toast-progress"
          [style.animation-duration]="notification.duration + 'ms'"
        ></div>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      max-width: 400px;
      pointer-events: none;
    }

    .toast {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      margin-bottom: 12px;
      overflow: hidden;
      pointer-events: auto;
      position: relative;
      transform: translateX(100%);
      animation: slideIn 0.3s ease-out forwards;
    }

    @keyframes slideIn {
      to {
        transform: translateX(0);
      }
    }

    .toast-content {
      display: flex;
      align-items: flex-start;
      padding: 16px;
      gap: 12px;
    }

    .toast-icon {
      flex-shrink: 0;
      font-size: 20px;
      line-height: 1;
    }

    .toast-message {
      flex: 1;
      font-size: 14px;
      line-height: 1.4;
      color: #333;
    }

    .toast-actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-shrink: 0;
    }

    .toast-retry,
    .toast-close {
      background: none;
      border: none;
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
      color: #666;
      padding: 4px;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s ease;
    }

    .toast-retry:hover,
    .toast-close:hover {
      color: #333;
      background-color: rgba(0, 0, 0, 0.05);
    }

    .toast-close {
      font-size: 20px;
    }

    .toast-progress {
      height: 3px;
      background: rgba(255, 255, 255, 0.3);
      animation: progress linear;
    }

    @keyframes progress {
      from {
        width: 100%;
      }
      to {
        width: 0%;
      }
    }

    /* Toast type styles */
    .toast-success {
      border-left: 4px solid #10b981;
    }

    .toast-success .toast-icon {
      color: #10b981;
    }

    .toast-success .toast-progress {
      background: #10b981;
    }

    .toast-error {
      border-left: 4px solid #ef4444;
    }

    .toast-error .toast-icon {
      color: #ef4444;
    }

    .toast-error .toast-progress {
      background: #ef4444;
    }

    .toast-warning {
      border-left: 4px solid #f59e0b;
    }

    .toast-warning .toast-icon {
      color: #f59e0b;
    }

    .toast-warning .toast-progress {
      background: #f59e0b;
    }

    .toast-info {
      border-left: 4px solid #3b82f6;
    }

    .toast-info .toast-icon {
      color: #3b82f6;
    }

    .toast-info .toast-progress {
      background: #3b82f6;
    }

    @media (max-width: 480px) {
      .toast-container {
        left: 20px;
        right: 20px;
        max-width: none;
      }

      .toast-content {
        padding: 12px;
      }

      .toast-message {
        font-size: 13px;
      }
    }
  `]
})
export class ToastNotificationsComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  private subscription?: Subscription;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.subscription = this.notificationService.getNotifications().subscribe(
      notifications => this.notifications = notifications
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  removeNotification(id: string): void {
    this.notificationService.removeNotification(id);
  }

  hasRetryCallback(notification: Notification): boolean {
    return !!(notification as any).retryCallback;
  }

  retryAction(notification: Notification): void {
    const retryCallback = (notification as any).retryCallback;
    if (retryCallback) {
      this.removeNotification(notification.id);
      retryCallback();
    }
  }

  trackByFn(index: number, notification: Notification): string {
    return notification.id;
  }

  getIcon(type: string): string {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return 'ℹ';
    }
  }
}