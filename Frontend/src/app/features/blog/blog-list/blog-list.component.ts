import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { BlogArticle } from '../../../models/blog.interface';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="blog-list-container">
      <div class="blog-header">
        <h1>Real Estate Blog</h1>
        <p>Stay informed with the latest real estate insights, tips, and market trends</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading">
        <p>Loading articles...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="error">
        <p>{{ error }}</p>
      </div>

      <!-- Articles Grid -->
      <div class="articles-grid" *ngIf="!loading && !error">
        <div *ngIf="articles.length === 0" class="no-articles">
          <p>No articles found. Check back soon for new content!</p>
        </div>
        
        <article 
          *ngFor="let article of articles" 
          class="article-card"
          [routerLink]="['/blog', article.id]">
          
          <div class="article-image" *ngIf="article.imageUrl">
            <img [src]="article.imageUrl" [alt]="article.title" />
          </div>
          
          <div class="article-content">
            <div class="article-meta">
              <span class="category">{{ article.category }}</span>
              <span class="date">{{ formatDate(article.publishedDate) }}</span>
            </div>
            
            <h2 class="article-title">{{ article.title }}</h2>
            <p class="article-summary">{{ article.excerpt }}</p>
            
            <div class="article-footer">
              <span class="author">By {{ article.authorName }}</span>
              <span class="read-more">Read More →</span>
            </div>
          </div>
        </article>
      </div>

      <!-- Navigation -->
      <div class="blog-navigation" *ngIf="!loading && !error && articles.length > 0">
        <button class="nav-btn" [routerLink]="['/']">← Back to Home</button>
      </div>
    </div>
  `,
  styles: [`
    .blog-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .blog-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .blog-header h1 {
      color: #2c3e50;
      margin-bottom: 10px;
    }

    .blog-header p {
      color: #7f8c8d;
      font-size: 1.1em;
    }

    .loading, .error {
      text-align: center;
      padding: 40px;
      color: #7f8c8d;
    }

    .error {
      color: #e74c3c;
    }

    .articles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 30px;
      margin-bottom: 40px;
    }

    .no-articles {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      color: #7f8c8d;
    }

    .article-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }

    .article-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }

    .article-image {
      height: 200px;
      overflow: hidden;
    }

    .article-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .article-content {
      padding: 20px;
    }

    .article-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      font-size: 0.9em;
    }

    .category {
      background: #3498db;
      color: white;
      padding: 4px 12px;
      border-radius: 15px;
      font-weight: 500;
    }

    .date {
      color: #7f8c8d;
    }

    .article-title {
      font-size: 1.3em;
      margin-bottom: 10px;
      color: #2c3e50;
      line-height: 1.4;
    }

    .article-summary {
      color: #7f8c8d;
      line-height: 1.6;
      margin-bottom: 20px;
    }

    .article-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.9em;
    }

    .author {
      color: #7f8c8d;
    }

    .read-more {
      color: #3498db;
      font-weight: 500;
    }

    .blog-navigation {
      text-align: center;
      padding: 20px 0;
    }

    .nav-btn {
      padding: 12px 24px;
      background: #3498db;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      transition: background 0.3s ease;
    }

    .nav-btn:hover {
      background: #2980b9;
    }

    @media (max-width: 768px) {
      .articles-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      
      .article-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 5px;
      }
    }
  `]
})
export class BlogListComponent implements OnInit {
  articles: BlogArticle[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadArticles();
  }

  loadArticles() {
    this.loading = true;
    this.error = null;

    this.apiService.getBlogArticles().subscribe({
      next: (articles) => {
        this.articles = articles;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading articles:', error);
        this.error = 'Failed to load articles. Please try again later.';
        this.loading = false;
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}