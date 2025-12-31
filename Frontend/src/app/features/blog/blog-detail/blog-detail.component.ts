import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { BlogArticle } from '../../../models/blog.interface';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="blog-detail-container">
      <!-- Loading State -->
      <div *ngIf="loading" class="loading">
        <p>Loading article...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="error">
        <p>{{ error }}</p>
        <button class="nav-btn" [routerLink]="['/blog']">← Back to Blog</button>
      </div>

      <!-- Article Content -->
      <article *ngIf="article && !loading && !error" class="article">
        <!-- Article Header -->
        <header class="article-header">
          <div class="article-meta">
            <span class="category">{{ article.category }}</span>
            <span class="date">{{ formatDate(article.publishedDate) }}</span>
          </div>
          
          <h1 class="article-title">{{ article.title }}</h1>
          
          <div class="article-author">
            <span>By {{ article.authorName }}</span>
          </div>
        </header>

        <!-- Featured Image -->
        <div class="article-image" *ngIf="article.imageUrl">
          <img [src]="article.imageUrl" [alt]="article.title" />
        </div>

        <!-- Article Summary -->
        <div class="article-summary">
          <p>{{ article.excerpt }}</p>
        </div>

        <!-- Article Content -->
        <div class="article-content" [innerHTML]="formatContent(article.content)">
        </div>

        <!-- Article Tags -->
        <div class="article-tags" *ngIf="article.tags">
          <h4>Tags:</h4>
          <span *ngFor="let tag of getTagsArray(article.tags)" class="tag">
            {{ tag }}
          </span>
        </div>

        <!-- Navigation -->
        <div class="article-navigation">
          <button class="nav-btn" [routerLink]="['/blog']">← Back to Blog</button>
          <button class="nav-btn secondary" [routerLink]="['/blog/category', article.category]">
            More in {{ article.category }}
          </button>
        </div>
      </article>
    </div>
  `,
  styles: [`
    .blog-detail-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .loading, .error {
      text-align: center;
      padding: 60px 20px;
    }

    .loading {
      color: #7f8c8d;
    }

    .error {
      color: #e74c3c;
    }

    .article {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .article-header {
      padding: 40px 40px 20px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    }

    .article-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      font-size: 0.9em;
    }

    .category {
      background: #3498db;
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-weight: 500;
    }

    .date {
      color: #7f8c8d;
      font-weight: 500;
    }

    .article-title {
      font-size: 2.5em;
      color: #2c3e50;
      margin-bottom: 15px;
      line-height: 1.2;
    }

    .article-author {
      color: #7f8c8d;
      font-style: italic;
    }

    .article-image {
      width: 100%;
      height: 400px;
      overflow: hidden;
    }

    .article-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .article-summary {
      padding: 30px 40px;
      background: #f8f9fa;
      border-left: 4px solid #3498db;
    }

    .article-summary p {
      font-size: 1.2em;
      color: #2c3e50;
      line-height: 1.6;
      margin: 0;
      font-style: italic;
    }

    .article-content {
      padding: 40px;
      line-height: 1.8;
      color: #2c3e50;
    }

    .article-content :global(h2) {
      color: #2c3e50;
      margin-top: 30px;
      margin-bottom: 15px;
    }

    .article-content :global(h3) {
      color: #34495e;
      margin-top: 25px;
      margin-bottom: 12px;
    }

    .article-content :global(p) {
      margin-bottom: 20px;
    }

    .article-content :global(ul),
    .article-content :global(ol) {
      margin-bottom: 20px;
      padding-left: 30px;
    }

    .article-content :global(li) {
      margin-bottom: 8px;
    }

    .article-content :global(blockquote) {
      border-left: 4px solid #3498db;
      padding-left: 20px;
      margin: 20px 0;
      font-style: italic;
      color: #7f8c8d;
    }

    .article-tags {
      padding: 20px 40px;
      border-top: 1px solid #ecf0f1;
    }

    .article-tags h4 {
      margin-bottom: 15px;
      color: #2c3e50;
    }

    .tag {
      display: inline-block;
      background: #ecf0f1;
      color: #2c3e50;
      padding: 6px 12px;
      border-radius: 15px;
      margin-right: 10px;
      margin-bottom: 5px;
      font-size: 0.9em;
    }

    .article-navigation {
      padding: 30px 40px;
      background: #f8f9fa;
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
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
      font-weight: 500;
    }

    .nav-btn:hover {
      background: #2980b9;
    }

    .nav-btn.secondary {
      background: #95a5a6;
    }

    .nav-btn.secondary:hover {
      background: #7f8c8d;
    }

    @media (max-width: 768px) {
      .blog-detail-container {
        padding: 10px;
      }

      .article-header {
        padding: 30px 20px 15px;
      }

      .article-title {
        font-size: 2em;
      }

      .article-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
      }

      .article-summary,
      .article-content,
      .article-tags,
      .article-navigation {
        padding-left: 20px;
        padding-right: 20px;
      }

      .article-image {
        height: 250px;
      }

      .article-navigation {
        flex-direction: column;
      }

      .nav-btn {
        text-align: center;
      }
    }
  `]
})
export class BlogDetailComponent implements OnInit {
  article: BlogArticle | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.loadArticle(id);
      }
    });
  }

  loadArticle(id: number) {
    this.loading = true;
    this.error = null;

    this.apiService.getBlogArticle(id).subscribe({
      next: (article) => {
        this.article = article;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading article:', error);
        this.error = 'Article not found or failed to load.';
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

  formatContent(content: string): string {
    // Simple content formatting - convert line breaks to paragraphs
    return content
      .split('\n\n')
      .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  getTagsArray(tags: string[]): string[] {
    return tags || [];
  }
}