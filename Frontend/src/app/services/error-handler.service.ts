import { Injectable, ErrorHandler } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalErrorHandler implements ErrorHandler {
  constructor(
    private router: Router,
    private notificationService: NotificationService
  ) {}

  handleError(error: any): void {
    console.error('Global error caught:', error);

    if (error instanceof HttpErrorResponse) {
      this.handleHttpError(error);
    } else {
      this.handleClientError(error);
    }
  }

  private handleHttpError(error: HttpErrorResponse): void {
    let message = 'An unexpected error occurred';
    let shouldNavigate = false;
    let navigationPath = '';
    
    switch (error.status) {
      case 0:
        // Network connectivity issues
        message = 'Unable to connect to the server. Please check your internet connection.';
        this.notificationService.showNetworkError();
        return;
      case 400:
        message = error.error?.message || 'Invalid request. Please check your input.';
        break;
      case 401:
        message = 'Your session has expired. Please log in again.';
        shouldNavigate = true;
        navigationPath = '/auth/login';
        break;
      case 403:
        message = 'You do not have permission to perform this action.';
        break;
      case 404:
        message = 'The requested resource was not found.';
        shouldNavigate = true;
        navigationPath = '/error/404';
        break;
      case 408:
        message = 'Request timeout. Please try again.';
        break;
      case 409:
        message = error.error?.message || 'Conflict occurred. The resource may have been modified by another user.';
        break;
      case 413:
        message = 'File too large. Please select a smaller file.';
        break;
      case 415:
        message = 'Unsupported file type. Please select a valid file format.';
        break;
      case 422:
        message = error.error?.message || 'Validation failed. Please check your input.';
        break;
      case 429:
        message = 'Too many requests. Please wait a moment before trying again.';
        break;
      case 500:
        message = 'Internal server error. Our team has been notified.';
        this.notificationService.showServerError();
        shouldNavigate = true;
        navigationPath = '/error/500';
        break;
      case 502:
        message = 'Bad gateway. The server is temporarily unavailable.';
        this.notificationService.showServerError();
        break;
      case 503:
        message = 'Service temporarily unavailable. Please try again in a few minutes.';
        this.notificationService.showServerError();
        break;
      case 504:
        message = 'Gateway timeout. The server took too long to respond.';
        break;
      default:
        message = `Server error (${error.status}): ${error.error?.message || error.message}`;
        if (error.status >= 500) {
          this.notificationService.showServerError();
        }
    }

    // Show the error message
    if (error.status !== 0 && error.status !== 500) {
      this.notificationService.showError(message);
    }

    // Navigate if needed
    if (shouldNavigate && navigationPath) {
      setTimeout(() => {
        this.router.navigate([navigationPath]);
      }, 1000); // Small delay to let user see the error message
    }
  }

  private handleClientError(error: Error): void {
    const message = error.message || 'An unexpected error occurred in the application.';
    this.notificationService.showError(message);
    
    // For critical client errors, navigate to error page
    if (error.message?.includes('ChunkLoadError') || error.message?.includes('Loading chunk')) {
      this.notificationService.showError('Application update detected. Please refresh the page.');
    }
  }
}