import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="favorites-container">
      <h1>My Favorites</h1>
      <p>Favorite properties will be displayed here.</p>
    </div>
  `,
  styles: [`
    .favorites-container {
      padding: 20px;
    }
  `]
})
export class FavoritesComponent {}