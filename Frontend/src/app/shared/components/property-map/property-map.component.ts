import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

declare var google: any;

@Component({
  selector: 'app-property-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="map-container">
      <div class="map-header" *ngIf="showHeader">
        <h3>{{ title || 'Property Location' }}</h3>
        <div class="coordinates" *ngIf="showCoordinates && latitude && longitude">
          <small>{{ latitude }}, {{ longitude }}</small>
        </div>
      </div>
      
      <div 
        #mapElement 
        class="google-map"
        [attr.data-testid]="'google-map'"
        [attr.data-lat]="latitude"
        [attr.data-lng]="longitude"
      >
        <!-- Fallback content for when Google Maps fails to load -->
        <div class="map-fallback" *ngIf="!isMapLoaded">
          <div class="fallback-content">
            <div class="map-icon">🗺️</div>
            <p>{{ fallbackMessage }}</p>
            <div class="coordinates" *ngIf="latitude && longitude">
              <strong>Coordinates:</strong> {{ latitude }}, {{ longitude }}
            </div>
            <button 
              class="retry-button" 
              *ngIf="hasError"
              (click)="retryMapLoad()"
            >
              Retry Loading Map
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .map-container {
      width: 100%;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .map-header {
      background: #f8f9fa;
      padding: 12px 16px;
      border-bottom: 1px solid #e1e5e9;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .map-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .coordinates {
      color: #666;
      font-size: 12px;
    }

    .google-map {
      width: 100%;
      height: 300px;
      position: relative;
      background: #f8f9fa;
    }

    .map-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    }

    .fallback-content {
      text-align: center;
      padding: 20px;
      max-width: 300px;
    }

    .map-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.7;
    }

    .fallback-content p {
      margin: 0 0 12px 0;
      color: #666;
      font-size: 14px;
      line-height: 1.4;
    }

    .fallback-content .coordinates {
      margin: 12px 0;
      padding: 8px 12px;
      background: rgba(0, 123, 255, 0.1);
      border-radius: 4px;
      font-size: 12px;
    }

    .retry-button {
      padding: 8px 16px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      transition: background-color 0.2s ease;
    }

    .retry-button:hover {
      background: #0056b3;
    }

    @media (max-width: 768px) {
      .google-map {
        height: 250px;
      }

      .map-header {
        padding: 10px 12px;
      }

      .map-header h3 {
        font-size: 14px;
      }
    }
  `]
})
export class PropertyMapComponent implements OnInit, OnDestroy {
  @Input() latitude?: number;
  @Input() longitude?: number;
  @Input() title?: string;
  @Input() address?: string;
  @Input() showHeader: boolean = true;
  @Input() showCoordinates: boolean = true;
  @Input() zoom: number = 15;
  @Input() markerTitle?: string;

  @ViewChild('mapElement', { static: true }) mapElement!: ElementRef;

  private map: any;
  private marker: any;
  private isGoogleMapsLoaded = false;
  
  isMapLoaded = false;
  hasError = false;
  fallbackMessage = 'Loading map...';

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeMap();
    } else {
      this.fallbackMessage = 'Map not available in server-side rendering';
    }
  }

  ngOnDestroy(): void {
    // Cleanup if needed
    if (this.map) {
      this.map = null;
    }
  }

  private async initializeMap(): Promise<void> {
    if (!this.latitude || !this.longitude) {
      this.fallbackMessage = 'Location coordinates not available';
      this.hasError = false;
      return;
    }

    try {
      await this.loadGoogleMapsScript();
      this.createMap();
    } catch (error) {
      console.error('Error loading Google Maps:', error);
      this.hasError = true;
      this.fallbackMessage = 'Failed to load Google Maps. Please check your internet connection.';
    }
  }

  private loadGoogleMapsScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Check if Google Maps is already loaded
      if (typeof google !== 'undefined' && google.maps) {
        this.isGoogleMapsLoaded = true;
        resolve();
        return;
      }

      // Check if script is already being loaded
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          this.isGoogleMapsLoaded = true;
          resolve();
        });
        existingScript.addEventListener('error', reject);
        return;
      }

      // Create and load the script
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY_HERE&libraries=places`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        this.isGoogleMapsLoaded = true;
        resolve();
      };
      
      script.onerror = () => {
        reject(new Error('Failed to load Google Maps script'));
      };

      document.head.appendChild(script);
    });
  }

  private createMap(): void {
    if (!this.isGoogleMapsLoaded || !this.latitude || !this.longitude) {
      return;
    }

    try {
      const mapOptions = {
        center: { lat: this.latitude, lng: this.longitude },
        zoom: this.zoom,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        mapTypeControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'on' }]
          }
        ]
      };

      this.map = new google.maps.Map(this.mapElement.nativeElement, mapOptions);

      // Add marker
      this.marker = new google.maps.Marker({
        position: { lat: this.latitude, lng: this.longitude },
        map: this.map,
        title: this.markerTitle || this.address || 'Property Location',
        animation: google.maps.Animation.DROP
      });

      // Add info window if address is provided
      if (this.address || this.markerTitle) {
        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; max-width: 200px;">
              <strong>${this.markerTitle || 'Property Location'}</strong>
              ${this.address ? `<br><small>${this.address}</small>` : ''}
            </div>
          `
        });

        this.marker.addListener('click', () => {
          infoWindow.open(this.map, this.marker);
        });
      }

      this.isMapLoaded = true;
      this.hasError = false;

    } catch (error) {
      console.error('Error creating map:', error);
      this.hasError = true;
      this.fallbackMessage = 'Error displaying map';
    }
  }

  retryMapLoad(): void {
    this.hasError = false;
    this.isMapLoaded = false;
    this.fallbackMessage = 'Retrying map load...';
    this.initializeMap();
  }

  // Public method to update map location
  updateLocation(latitude: number, longitude: number, address?: string): void {
    this.latitude = latitude;
    this.longitude = longitude;
    this.address = address;

    if (this.map && this.isMapLoaded) {
      const newPosition = { lat: latitude, lng: longitude };
      
      // Update map center
      this.map.setCenter(newPosition);
      
      // Update marker position
      if (this.marker) {
        this.marker.setPosition(newPosition);
      }
    } else {
      // Reinitialize map with new coordinates
      this.initializeMap();
    }
  }
}