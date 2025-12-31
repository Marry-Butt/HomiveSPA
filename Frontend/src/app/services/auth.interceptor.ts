import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { LoadingService } from './loading.service';
import { NotificationService } from './notification.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private loadingService: LoadingService,
    private notificationService: NotificationService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Show loading indicator for non-background requests
    if (!request.headers.has('X-Skip-Loading')) {
      this.loadingService.show();
    }

    // Get the auth token from the service
    const authToken = this.authService.getAuthToken();

    // Clone the request and add the authorization header if we have a token
    let authRequest = request;
    if (authToken) {
      authRequest = request.clone({
        setHeaders: {
          Authorization: `Bearer ${authToken}`
        }
      });
    }

    return next.handle(authRequest).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle specific HTTP errors
        if (error.status === 401) {
          // Unauthorized - clear auth and redirect to login
          this.authService.logout();
          this.notificationService.showError('Your session has expired. Please log in again.');
        } else if (error.status === 403) {
          this.notificationService.showError('You do not have permission to perform this action.');
        } else if (error.status === 0) {
          this.notificationService.showError('Unable to connect to the server. Please check your internet connection.');
        }
        
        return throwError(() => error);
      }),
      finalize(() => {
        // Hide loading indicator
        if (!request.headers.has('X-Skip-Loading')) {
          this.loadingService.hide();
        }
      })
    );
  }
}