import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, PLATFORM_ID, Inject, Output, EventEmitter } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Property } from '../../../models/property.interface';

declare var google: any;

@Component({
  selector: 'app-properties-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="properties-map-container">
      <div class="map-header" *ngIf="showHeader">
        <h3>{{ title || 'Properties Map' }}</h3>
        <div class="property-count" *ngIf="properties.length > 0">
          {{ properties.length }} {{ properties.length === 1 ? 'property' : 'properties' }}
        </div>
      </div>
      
      <div 
        #mapElement 
        class="google-map"
        [attr.data-testid]="'properties-map'"
      >
        <!-- Fallback content -->
        <div class="map-fallback" *ngIf="!isMapLoaded">
          <div class="fallback-content">
            <div class="map-icon">🗺️</div>
            <p>{{ fallbackMessage }}</p>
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
    .properties-map-container {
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

    .property-count {
      color: #666;
      font-size: 12px;
      background: #e9ecef;
      padding: 4px 8px;
      border-radius: 12px;
    }

    .google-map {
      width: 100%;
      height: 400px;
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
        height: 300px;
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
export class PropertiesMapComponent implements OnInit, OnDestroy {
  @Input() properties: Property[] = [];
  @Input() title?: string;
  @Input() showHeader: boolean = true;
  @Input() zoom: number = 12;
  @Input() enableClustering: boolean = true;
  @Output() propertySelected = new EventEmitter<Property>();

  @ViewChild('mapElement', { static: true }) mapElement!: ElementRef;

  private map: any;
  private markers: any[] = [];
  private markerCluster: any;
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
    this.clearMarkers();
    if (this.map) {
      this.map = null;
    }
  }

  ngOnChanges(): void {
    if (this.isMapLoaded && this.map) {
      this.updateMarkers();
    }
  }

  private async initializeMap(): Promise<void> {
    if (!this.properties || this.properties.length === 0) {
      this.fallbackMessage = 'No properties to display on map';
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
    if (!this.isGoogleMapsLoaded || !this.properties || this.properties.length === 0) {
      return;
    }

    try {
      // Calculate center point from all properties
      const center = this.calculateCenter();
      
      const mapOptions = {
        center: center,
        zoom: this.zoom,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        mapTypeControl: false
      };

      this.map = new google.maps.Map(this.mapElement.nativeElement, mapOptions);
      this.updateMarkers();
      this.isMapLoaded = true;
      this.hasError = false;

    } catch (error) {
      console.error('Error creating map:', error);
      this.hasError = true;
      this.fallbackMessage = 'Error displaying map';
    }
  }

  private calculateCenter(): { lat: number, lng: number } {
    if (this.properties.length === 0) {
      return { lat: 0, lng: 0 };
    }

    const validProperties = this.properties.filter(p => p.latitude && p.longitude);
    
    if (validProperties.length === 0) {
      return { lat: 0, lng: 0 };
    }

    const sum = validProperties.reduce(
      (acc, property) => ({
        lat: acc.lat + property.latitude!,
        lng: acc.lng + property.longitude!
      }),
      { lat: 0, lng: 0 }
    );

    return {
      lat: sum.lat / validProperties.length,
      lng: sum.lng / validProperties.length
    };
  }

  private updateMarkers(): void {
    if (!this.map) return;

    // Clear existing markers
    this.clearMarkers();

    // Create new markers
    const validProperties = this.properties.filter(p => p.latitude && p.longitude);
    
    validProperties.forEach(property => {
      const marker = new google.maps.Marker({
        position: { lat: property.latitude!, lng: property.longitude! },
        map: this.map,
        title: property.title,
        animation: google.maps.Animation.DROP
      });

      // Create info window
      const infoWindow = new google.maps.InfoWindow({
        content: this.createInfoWindowContent(property)
      });

      // Add click listeners
      marker.addListener('click', () => {
        infoWindow.open(this.map, marker);
        this.propertySelected.emit(property);
      });

      this.markers.push(marker);
    });

    // Add clustering if enabled and we have multiple markers
    if (this.enableClustering && this.markers.length > 1) {
      this.addMarkerClustering();
    }

    // Fit map to show all markers
    if (this.markers.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      this.markers.forEach(marker => bounds.extend(marker.getPosition()));
      this.map.fitBounds(bounds);
    }
  }

  private createInfoWindowContent(property: Property): string {
    return `
      <div style="padding: 8px; max-width: 250px;">
        <h4 style="margin: 0 0 8px 0; font-size: 14px;">${property.title}</h4>
        <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${property.location}, ${property.city}</p>
        <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold; color: #007bff;">$${property.price.toLocaleString()}</p>
        <div style="font-size: 11px; color: #888;">
          ${property.bedrooms} bed • ${property.bathrooms} bath • ${property.areaSquareFeet} sq ft
        </div>
      </div>
    `;
  }

  private addMarkerClustering(): void {
    // Simple clustering implementation (in a real app, you'd use @googlemaps/markerclusterer)
    // For now, we'll just group nearby markers visually
    try {
      // This is a placeholder for marker clustering
      // In production, you would install and use @googlemaps/markerclusterer
      console.log('Marker clustering would be implemented here with @googlemaps/markerclusterer');
    } catch (error) {
      console.warn('Marker clustering not available:', error);
    }
  }

  private clearMarkers(): void {
    this.markers.forEach(marker => {
      marker.setMap(null);
    });
    this.markers = [];

    if (this.markerCluster) {
      this.markerCluster.clearMarkers();
      this.markerCluster = null;
    }
  }

  retryMapLoad(): void {
    this.hasError = false;
    this.isMapLoaded = false;
    this.fallbackMessage = 'Retrying map load...';
    this.initializeMap();
  }

  // Public method to update properties
  updateProperties(properties: Property[]): void {
    this.properties = properties;
    if (this.isMapLoaded && this.map) {
      this.updateMarkers();
    } else {
      this.initializeMap();
    }
  }
}