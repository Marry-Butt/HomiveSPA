import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Property, PropertyType } from '../../../models/property.interface';
import { LazyLoadImageDirective } from '../../directives/lazy-load-image.directive';

@Component({
  selector: 'app-property-card',
  standalone: true,
  imports: [CommonModule, RouterModule, LazyLoadImageDirective],
  template: `
    <div 
      class="property-card" 
      [class.list-view]="viewMode === 'list'"
      [class.grid-view]="viewMode === 'grid'"
      (click)="onCardClick()"
    >
      <div class="property-image">
        <img 
          [appLazyLoadImage]="getImageUrl()" 
          [alt]="property.title"
          class="card-image"
          (error)="onImageError($event)"
        />
        <div class="property-type-badge">{{ getPropertyTypeText() }}</div>
        <button 
          class="favorite-button"
          (click)="onFavoriteClick($event)"
          [class.favorited]="isFavorited"
          title="Add to favorites"
        >
          {{ isFavorited ? '❤️' : '🤍' }}
        </button>
      </div>
      
      <div class="property-info">
        <h3 class="property-title">{{ property.title }}</h3>
        <p class="property-location">{{ property.location }}, {{ property.city }}</p>
        <div class="property-details">
          <span class="bedrooms">{{ property.bedrooms }} bed</span>
          <span class="bathrooms">{{ property.bathrooms }} bath</span>
          <span class="area">{{ property.areaSquareFeet | number:'1.0-0' }} sq ft</span>
        </div>
        <p class="property-description" *ngIf="viewMode === 'list'">
          {{ property.description | slice:0:150 }}{{ property.description.length > 150 ? '...' : '' }}
        </p>
        <div class="property-footer">
          <div class="property-price">\${{ property.price | number:'1.2-2' }}</div>
          <div class="property-owner" *ngIf="viewMode === 'list'">
            Contact: {{ property.ownerName }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .property-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      background: white;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .property-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .property-card.list-view {
      flex-direction: row;
      height: auto;
    }

    .property-image {
      position: relative;
      height: 200px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .property-card.list-view .property-image {
      width: 250px;
      height: 180px;
    }

    .card-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.3s ease;
    }

    .card-image.lazy-loading {
      opacity: 0.7;
      filter: blur(2px);
    }

    .card-image.lazy-loaded {
      opacity: 1;
      filter: none;
    }

    .card-image.lazy-error {
      opacity: 0.5;
    }

    .property-type-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .favorite-button {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(255, 255, 255, 0.9);
      border: none;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .favorite-button:hover {
      background: white;
      transform: scale(1.1);
    }

    .favorite-button.favorited {
      background: rgba(220, 53, 69, 0.1);
    }

    .property-info {
      padding: 16px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .property-title {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
      line-height: 1.3;
    }

    .property-location {
      margin: 0 0 12px 0;
      color: #666;
      font-size: 14px;
    }

    .property-details {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
      font-size: 14px;
      color: #666;
    }

    .property-details span {
      display: flex;
      align-items: center;
    }

    .property-description {
      margin: 0 0 12px 0;
      color: #666;
      font-size: 14px;
      line-height: 1.4;
    }

    .property-footer {
      margin-top: auto;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .property-card.grid-view .property-footer {
      flex-direction: column;
      align-items: flex-start;
    }

    .property-price {
      font-size: 20px;
      font-weight: 700;
      color: #2c5aa0;
    }

    .property-owner {
      font-size: 12px;
      color: #666;
      text-align: right;
    }

    .property-card.grid-view .property-owner {
      text-align: left;
      margin-top: 4px;
    }

    @media (max-width: 768px) {
      .property-card.list-view {
        flex-direction: column;
      }

      .property-card.list-view .property-image {
        width: 100%;
        height: 200px;
      }

      .property-details {
        flex-direction: column;
        gap: 4px;
      }
      
      .property-title {
        font-size: 16px;
      }
      
      .property-price {
        font-size: 18px;
      }

      .property-footer {
        flex-direction: column;
        align-items: flex-start;
      }

      .property-owner {
        text-align: left;
        margin-top: 4px;
      }
    }
  `]
})
export class PropertyCardComponent {
  @Input() property!: Property;
  @Input() viewMode: 'grid' | 'list' = 'grid';
  @Input() isFavorited: boolean = false;
  @Input() showActions: boolean = true;
  @Input() isRental: boolean = false;
  @Output() propertyClick = new EventEmitter<Property>();
  @Output() favoriteToggle = new EventEmitter<Property>();

  onCardClick(): void {
    this.propertyClick.emit(this.property);
  }

  onFavoriteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.favoriteToggle.emit(this.property);
  }

  getImageUrl(): string {
    if (this.property.images && this.property.images.length > 0) {
      const firstImage = this.property.images.sort((a, b) => a.displayOrder - b.displayOrder)[0];
      return `https://localhost:7000${firstImage.filePath}`;
    }
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }

  getPropertyTypeText(): string {
    switch (this.property.type) {
      case PropertyType.House:
        return 'House';
      case PropertyType.Apartment:
        return 'Apartment';
      case PropertyType.Plot:
        return 'Plot';
      default:
        return 'Property';
    }
  }

  onImageError(event: any): void {
    event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
  }
}