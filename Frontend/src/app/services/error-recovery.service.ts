import { Injectable } from '@angular/core';
import { Observable, timer, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { NotificationService } from './notification.service';
import { LoadingService } from './loading.service';

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorRecoveryService {
  private readonly defaultRetryConfig: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2
  };

  constructor(
    private notificationService: NotificationService,
    private loadingService: LoadingService
  ) {}

  // Retry an operation with exponential backoff
  retryWithBackoff<T>(
    operation: () => Observable<T>,
    config: Partial<RetryConfig> = {},
    operationName?: string
  ): Observable<T> {
    const finalConfig = { ...this.defaultRetryConfig, ...config };
    
    return this.executeWithRetry(operation, finalConfig, 0, operationName);
  }

  private executeWithRetry<T>(
    operation: () => Observable<T>,
    config: RetryConfig,
    attempt: number,
    operationName?: string
  ): Observable<T> {
    return operation().pipe(
      catchError(error => {
        if (attempt >= config.maxRetries) {
          // Max retries reached, show final error
          this.handleFinalError(error, operationName);
          throw error;
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
          config.baseDelay * Math.pow(config.backoffMultiplier, attempt),
          config.maxDelay
        );

        // Show retry notification
        if (operationName) {
          this.notificationService.showInfo(
            `${operationName} failed. Retrying in ${Math.ceil(delay / 1000)} seconds... (Attempt ${attempt + 1}/${config.maxRetries})`
          );
        }

        // Wait and retry
        return timer(delay).pipe(
          switchMap(() => this.executeWithRetry(operation, config, attempt + 1, operationName))
        );
      })
    );
  }

  // Handle network connectivity issues
  handleNetworkError<T>(
    operation: () => Observable<T>,
    operationName?: string
  ): Observable<T> {
    return this.retryWithBackoff(
      operation,
      {
        maxRetries: 5,
        baseDelay: 2000,
        maxDelay: 30000
      },
      operationName || 'Network operation'
    ).pipe(
      catchError(error => {
        this.notificationService.showRetryableError(
          'Network connection failed. Please check your internet connection.',
          () => this.handleNetworkError(operation, operationName).subscribe()
        );
        return of(null as T);
      })
    );
  }

  // Handle server errors with appropriate retry logic
  handleServerError<T>(
    operation: () => Observable<T>,
    operationName?: string
  ): Observable<T> {
    return this.retryWithBackoff(
      operation,
      {
        maxRetries: 3,
        baseDelay: 5000,
        maxDelay: 20000
      },
      operationName || 'Server operation'
    ).pipe(
      catchError(error => {
        this.notificationService.showRetryableError(
          'Server is temporarily unavailable. Please try again later.',
          () => this.handleServerError(operation, operationName).subscribe()
        );
        return of(null as T);
      })
    );
  }

  // Handle timeout errors
  handleTimeoutError<T>(
    operation: () => Observable<T>,
    operationName?: string
  ): Observable<T> {
    return this.retryWithBackoff(
      operation,
      {
        maxRetries: 2,
        baseDelay: 3000,
        maxDelay: 10000
      },
      operationName || 'Timed out operation'
    ).pipe(
      catchError(error => {
        this.notificationService.showRetryableError(
          'Operation timed out. The server may be busy.',
          () => this.handleTimeoutError(operation, operationName).subscribe()
        );
        return of(null as T);
      })
    );
  }

  // Graceful degradation for non-critical operations
  withGracefulDegradation<T>(
    operation: () => Observable<T>,
    fallbackValue: T,
    operationName?: string
  ): Observable<T> {
    return operation().pipe(
      catchError(error => {
        console.warn(`${operationName || 'Operation'} failed, using fallback:`, error);
        this.notificationService.showWarning(
          `${operationName || 'Some features'} may not be available right now.`
        );
        return of(fallbackValue);
      })
    );
  }

  // Batch operation error handling
  handleBatchOperation<T>(
    items: any[],
    operation: (item: any) => Observable<T>,
    operationName: string
  ): Observable<T[]> {
    const notificationId = this.notificationService.showBatchOperationStart(operationName, items.length);
    const results: T[] = [];
    let completed = 0;
    let failed = 0;

    return new Observable(observer => {
      items.forEach((item, index) => {
        operation(item).pipe(
          catchError(error => {
            failed++;
            console.error(`${operationName} failed for item ${index}:`, error);
            return of(null as T);
          })
        ).subscribe({
          next: (result) => {
            if (result !== null) {
              results.push(result);
            }
            completed++;
            
            this.notificationService.updateBatchProgress(
              notificationId,
              operationName,
              completed,
              items.length
            );

            if (completed === items.length) {
              if (failed === 0) {
                this.notificationService.completeBatchOperation(notificationId, operationName, items.length);
              } else {
                this.notificationService.removeNotification(notificationId);
                this.notificationService.showWarning(
                  `${operationName} completed with ${failed} failures out of ${items.length} items.`
                );
              }
              observer.next(results);
              observer.complete();
            }
          },
          error: (error) => {
            observer.error(error);
          }
        });
      });
    });
  }

  private handleFinalError(error: any, operationName?: string): void {
    let message = 'Operation failed after multiple attempts.';
    
    if (error.status === 0) {
      message = 'Network connection failed. Please check your internet connection.';
    } else if (error.status >= 500) {
      message = 'Server error occurred. Please try again later.';
    } else if (error.status === 408) {
      message = 'Request timed out. Please try again.';
    }

    if (operationName) {
      message = `${operationName}: ${message}`;
    }

    this.notificationService.showError(message, true);
  }
}