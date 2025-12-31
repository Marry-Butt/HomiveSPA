export interface BlogArticle {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  category: string;
  publishedDate: string;
  updatedDate: string;
  authorName: string;
  authorEmail: string;
  isPublished: boolean;
  tags: string[];
  imageUrl?: string;
}

export interface BlogArticleList {
  articles: BlogArticle[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface CreateBlogArticle {
  title: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  imageUrl?: string;
  isPublished?: boolean;
}

export interface UpdateBlogArticle {
  title: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  imageUrl?: string;
  isPublished?: boolean;
}

export interface BlogSearchFilter {
  category?: string;
  tags?: string[];
  searchTerm?: string;
  page?: number;
  pageSize?: number;
}