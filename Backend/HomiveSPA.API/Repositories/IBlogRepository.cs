using HomiveSPA.API.Models;

namespace HomiveSPA.API.Repositories
{
    public interface IBlogRepository
    {
        Task<IEnumerable<BlogArticle>> GetAllPublishedArticlesAsync();
        Task<IEnumerable<BlogArticle>> GetArticlesByCategoryAsync(string category);
        Task<BlogArticle?> GetArticleByIdAsync(int id);
        Task<BlogArticle> CreateArticleAsync(BlogArticle article);
        Task<BlogArticle> UpdateArticleAsync(BlogArticle article);
        Task<bool> DeleteArticleAsync(int id);
        Task<IEnumerable<string>> GetCategoriesAsync();
    }
}