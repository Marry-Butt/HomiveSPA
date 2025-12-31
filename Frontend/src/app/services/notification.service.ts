import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  persistent?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<Notification[]>([]);
  private notificationId = 0;

  getNotifications(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  showSuccess(message: string, duration: number = 5000): void {
    this.addNotification({
      type: 'success',
      message,
      duration
    });
  }

  showError(message: string, persistent: boolean = false): void {
    this.addNotification({
      type: 'error',
      message,
      duration: persistent ? undefined : 8000,
      persistent
    });
  }

  showWarning(message: string, duration: number = 6000): void {
    this.addNotification({
      type: 'warning',
      message,
      duration
    });
  }

  showInfo(message: string, duration: number = 4000): void {
    this.addNotification({
      type: 'info',
      message,
      duration
    });
  }

  // Specialized notification methods for common scenarios
  showNetworkError(): void {
    this.showError('Network connection lost. Please check your internet connection and try again.', true);
  }

  showServerError(): void {
    this.showError('Server is temporarily unavailable. Please try again in a few minutes.', true);
  }

  showValidationError(message: string): void {
    this.showWarning(message, 6000);
  }

  showFormSuccess(action: string = 'saved'): void {
    this.showSuccess(`Your changes have been ${action} successfully!`);
  }

  // Enhanced error notifications with retry functionality
  showRetryableError(message: string, retryCallback?: () => void): void {
    const notification: Omit<Notification, 'id'> = {
      type: 'error',
      message: `${message} ${retryCallback ? 'Click to retry.' : ''}`,
      persistent: true
    };

    const id = (++this.notificationId).toString();
    const newNotification: Notification = { ...notification, id };
    
    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, newNotification]);

    // Store retry callback for later use
    if (retryCallback) {
      (newNotification as any).retryCallback = retryCallback;
    }
  }

  // Progress notifications for long-running operations
  showProgressNotification(message: string, progress?: number): string {
    const id = (++this.notificationId).toString();
    const notification: Notification = {
      id,
      type: 'info',
      message: progress !== undefined ? `${message} (${progress}%)` : message,
      persistent: true
    };
    
    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, notification]);
    
    return id;
  }

  updateProgressNotification(id: string, message: string, progress?: number): void {
    const currentNotifications = this.notifications$.value;
    const updatedNotifications = currentNotifications.map(n => 
      n.id === id 
        ? { ...n, message: progress !== undefined ? `${message} (${progress}%)` : message }
        : n
    );
    this.notifications$.next(updatedNotifications);
  }

  completeProgressNotification(id: string, successMessage?: string): void {
    this.removeNotification(id);
    if (successMessage) {
      this.showSuccess(successMessage);
    }
  }

  // Batch operations notifications
  showBatchOperationStart(operationName: string, totalItems: number): string {
    return this.showProgressNotification(`${operationName}: Processing ${totalItems} items...`, 0);
  }

  updateBatchProgress(id: string, operationName: string, completed: number, total: number): void {
    const progress = Math.round((completed / total) * 100);
    this.updateProgressNotification(id, `${operationName}: ${completed}/${total} completed`, progress);
  }

  completeBatchOperation(id: string, operationName: string, totalItems: number): void {
    this.completeProgressNotification(id, `${operationName} completed successfully! Processed ${totalItems} items.`);
  }

  private addNotification(notification: Omit<Notification, 'id'>): void {
    const id = (++this.notificationId).toString();
    const newNotification: Notification = { ...notification, id };
    
    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, newNotification]);

    // Auto-remove notification after duration (if not persistent)
    if (notification.duration && !notification.persistent) {
      setTimeout(() => {
        this.removeNotification(id);
      }, notification.duration);
    }
  }

  removeNotification(id: string): void {
    const currentNotifications = this.notifications$.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.notifications$.next(filteredNotifications);
  }

  clearAll(): void {
    this.notifications$.next([]);
  }
}