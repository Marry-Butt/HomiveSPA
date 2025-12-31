using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Models;

namespace HomiveSPA.API.Repositories
{
    public class BlogRepository : IBlogRepository
    {
        private readonly HomiveSpaDbContext _context;

        public BlogRepository(HomiveSpaDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<BlogArticle>> GetAllPublishedArticlesAsync()
        {
            return await _context.BlogArticles
                .Include(ba => ba.Author)
                .Where(ba => ba.IsPublished)
                .OrderByDescending(ba => ba.PublishedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<BlogArticle>> GetArticlesByCategoryAsync(string category)
        {
            return await _context.BlogArticles
                .Include(ba => ba.Author)
                .Where(ba => ba.IsPublished && ba.Category.ToLower() == category.ToLower())
                .OrderByDescending(ba => ba.PublishedDate)
                .ToListAsync();
        }

        public async Task<BlogArticle?> GetArticleByIdAsync(int id)
        {
            return await _context.BlogArticles
                .Include(ba => ba.Author)
                .FirstOrDefaultAsync(ba => ba.Id == id && ba.IsPublished);
        }

        public async Task<BlogArticle> CreateArticleAsync(BlogArticle article)
        {
            article.CreatedDate = DateTime.UtcNow;
            article.UpdatedDate = DateTime.UtcNow;
            if (article.IsPublished && article.PublishedDate == default)
            {
                article.PublishedDate = DateTime.UtcNow;
            }

            _context.BlogArticles.Add(article);
            await _context.SaveChangesAsync();
            return article;
        }

        public async Task<BlogArticle> UpdateArticleAsync(BlogArticle article)
        {
            article.UpdatedDate = DateTime.UtcNow;
            _context.BlogArticles.Update(article);
            await _context.SaveChangesAsync();
            return article;
        }

        public async Task<bool> DeleteArticleAsync(int id)
        {
            var article = await _context.BlogArticles.FindAsync(id);
            if (article == null)
                return false;

            _context.BlogArticles.Remove(article);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<string>> GetCategoriesAsync()
        {
            return await _context.BlogArticles
                .Where(ba => ba.IsPublished && !string.IsNullOrEmpty(ba.Category))
                .Select(ba => ba.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToListAsync();
        }
    }
}