import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { LoadingService, LoadingState } from '../../../services/loading.service';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loading-overlay" *ngIf="loadingState.isLoading">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <div class="loading-text">
          {{ loadingState.message || 'Loading...' }}
        </div>
        <div class="progress-container" *ngIf="loadingState.progress !== undefined">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              [style.width.%]="loadingState.progress"
            ></div>
          </div>
          <div class="progress-text">{{ loadingState.progress | number:'1.0-0' }}%</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9998;
      backdrop-filter: blur(2px);
    }

    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .loading-text {
      font-size: 16px;
      color: #666;
      font-weight: 500;
      margin-bottom: 8px;
    }

    .progress-container {
      width: 200px;
      margin-top: 16px;
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background-color: #f0f0f0;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 8px;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 12px;
      color: #888;
      text-align: center;
    }

    @media (max-width: 480px) {
      .spinner {
        width: 32px;
        height: 32px;
        border-width: 3px;
      }

      .loading-text {
        font-size: 14px;
      }

      .progress-container {
        width: 150px;
      }
    }
  `]
})
export class LoadingSpinnerComponent implements OnInit, OnDestroy {
  loadingState: LoadingState = { isLoading: false };
  private subscription?: Subscription;

  constructor(private loadingService: LoadingService) {}

  ngOnInit(): void {
    this.subscription = this.loadingService.loadingState$.subscribe(
      state => this.loadingState = state
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}