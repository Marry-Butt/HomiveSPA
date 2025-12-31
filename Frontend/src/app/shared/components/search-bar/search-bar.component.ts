import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-bar-container">
      <div class="search-input-wrapper">
        <input
          type="text"
          class="search-input"
          placeholder="Search by location, city, or ZIP code..."
          [(ngModel)]="searchTerm"
          (input)="onSearchInput($event)"
          [class.has-suggestions]="showSuggestions && suggestions.length > 0"
        />
        <button 
          class="search-button"
          (click)="onSearch()"
          [disabled]="isSearching"
        >
          <span class="search-icon">🔍</span>
          Search
        </button>
      </div>
      
      <!-- Autocomplete suggestions -->
      <div 
        class="suggestions-dropdown" 
        *ngIf="showSuggestions && suggestions.length > 0"
      >
        <div 
          class="suggestion-item"
          *ngFor="let suggestion of suggestions; trackBy: trackBySuggestion"
          (click)="selectSuggestion(suggestion)"
        >
          {{ suggestion }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-bar-container {
      position: relative;
      width: 100%;
      max-width: 600px;
    }

    .search-input-wrapper {
      display: flex;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      overflow: hidden;
      background: white;
      transition: border-color 0.2s ease;
    }

    .search-input-wrapper:focus-within {
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
    }

    .search-input {
      flex: 1;
      padding: 12px 16px;
      border: none;
      outline: none;
      font-size: 16px;
      background: transparent;
    }

    .search-input.has-suggestions {
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;
    }

    .search-button {
      padding: 12px 20px;
      background: #007bff;
      color: white;
      border: none;
      cursor: pointer;
      font-size: 16px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background-color 0.2s ease;
    }

    .search-button:hover:not(:disabled) {
      background: #0056b3;
    }

    .search-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }

    .search-icon {
      font-size: 14px;
    }

    .suggestions-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 2px solid #007bff;
      border-top: none;
      border-radius: 0 0 8px 8px;
      max-height: 200px;
      overflow-y: auto;
      z-index: 1000;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .suggestion-item {
      padding: 12px 16px;
      cursor: pointer;
      border-bottom: 1px solid #f8f9fa;
      transition: background-color 0.2s ease;
    }

    .suggestion-item:hover {
      background: #f8f9fa;
    }

    .suggestion-item:last-child {
      border-bottom: none;
    }

    @media (max-width: 768px) {
      .search-input-wrapper {
        flex-direction: column;
      }

      .search-button {
        border-radius: 0;
        justify-content: center;
      }

      .search-input {
        border-bottom: 1px solid #e1e5e9;
      }
    }
  `]
})
export class SearchBarComponent {
  @Input() placeholder: string = 'Search by location, city, or ZIP code...';
  @Input() isSearching: boolean = false;
  @Output() search = new EventEmitter<string>();
  @Output() suggestionSelected = new EventEmitter<string>();

  searchTerm: string = '';
  suggestions: string[] = [];
  showSuggestions: boolean = false;
  
  private searchSubject = new Subject<string>();

  constructor() {
    // Set up debounced search for autocomplete
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.generateSuggestions(term);
    });
  }

  onSearchInput(event: any): void {
    const value = event.target.value;
    this.searchTerm = value;
    
    if (value.length >= 2) {
      this.searchSubject.next(value);
      this.showSuggestions = true;
    } else {
      this.showSuggestions = false;
      this.suggestions = [];
    }
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.search.emit(this.searchTerm.trim());
      this.showSuggestions = false;
    }
  }

  selectSuggestion(suggestion: string): void {
    this.searchTerm = suggestion;
    this.showSuggestions = false;
    this.suggestionSelected.emit(suggestion);
    this.search.emit(suggestion);
  }

  trackBySuggestion(index: number, suggestion: string): string {
    return suggestion;
  }

  private generateSuggestions(term: string): void {
    // Mock suggestions - in a real app, this would come from an API
    const mockLocations = [
      'New York, NY',
      'Los Angeles, CA',
      'Chicago, IL',
      'Houston, TX',
      'Phoenix, AZ',
      'Philadelphia, PA',
      'San Antonio, TX',
      'San Diego, CA',
      'Dallas, TX',
      'San Jose, CA',
      'Austin, TX',
      'Jacksonville, FL',
      'Fort Worth, TX',
      'Columbus, OH',
      'Charlotte, NC',
      'San Francisco, CA',
      'Indianapolis, IN',
      'Seattle, WA',
      'Denver, CO',
      'Washington, DC'
    ];

    this.suggestions = mockLocations
      .filter(location => 
        location.toLowerCase().includes(term.toLowerCase())
      )
      .slice(0, 5); // Limit to 5 suggestions
  }
}