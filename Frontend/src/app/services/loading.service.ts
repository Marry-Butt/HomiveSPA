import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';

export interface LoadingState {
  isLoading: boolean;
  message?: string;
  progress?: number; // 0-100
}

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingStateSubject = new BehaviorSubject<LoadingState>({ isLoading: false });
  private loadingCounter = 0;
  private currentMessage = '';

  get loadingState$(): Observable<LoadingState> {
    return this.loadingStateSubject.asObservable();
  }

  get isLoading$(): Observable<boolean> {
    return this.loadingStateSubject.asObservable().pipe(
      map(state => state.isLoading)
    );
  }

  get isLoading(): boolean {
    return this.loadingStateSubject.value.isLoading;
  }

  show(message?: string): void {
    this.loadingCounter++;
    if (message) {
      this.currentMessage = message;
    }
    
    if (this.loadingCounter === 1) {
      this.loadingStateSubject.next({
        isLoading: true,
        message: this.currentMessage
      });
    }
  }

  hide(): void {
    if (this.loadingCounter > 0) {
      this.loadingCounter--;
    }
    
    if (this.loadingCounter === 0) {
      this.loadingStateSubject.next({ isLoading: false });
      this.currentMessage = '';
    }
  }

  forceHide(): void {
    this.loadingCounter = 0;
    this.currentMessage = '';
    this.loadingStateSubject.next({ isLoading: false });
  }

  updateProgress(progress: number, message?: string): void {
    if (this.isLoading) {
      this.loadingStateSubject.next({
        isLoading: true,
        message: message || this.currentMessage,
        progress: Math.max(0, Math.min(100, progress))
      });
    }
  }

  updateMessage(message: string): void {
    if (this.isLoading) {
      this.currentMessage = message;
      this.loadingStateSubject.next({
        isLoading: true,
        message: message,
        progress: this.loadingStateSubject.value.progress
      });
    }
  }

  // Utility method to wrap async operations with loading
  withLoading<T>(operation: Observable<T>, message?: string): Observable<T> {
    this.show(message);
    return operation.pipe(
      finalize(() => this.hide())
    );
  }

  // Utility method for operations with progress tracking
  withProgress<T>(
    operation: Observable<T>, 
    message?: string,
    progressCallback?: (progress: number) => void
  ): Observable<T> {
    this.show(message);
    
    if (progressCallback) {
      // Simulate progress updates if callback is provided
      const interval = setInterval(() => {
        const currentProgress = this.loadingStateSubject.value.progress || 0;
        if (currentProgress < 90) {
          const newProgress = currentProgress + Math.random() * 10;
          this.updateProgress(newProgress);
          progressCallback(newProgress);
        }
      }, 500);

      return operation.pipe(
        finalize(() => {
          clearInterval(interval);
          this.updateProgress(100);
          setTimeout(() => this.hide(), 200);
        })
      );
    }

    return operation.pipe(
      finalize(() => this.hide())
    );
  }
}