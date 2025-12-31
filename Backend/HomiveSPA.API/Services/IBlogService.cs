using HomiveSPA.API.DTOs;

namespace HomiveSPA.API.Services
{
    public interface IBlogService
    {
        Task<IEnumerable<BlogArticleListDto>> GetAllArticlesAsync();
        Task<IEnumerable<BlogArticleListDto>> GetArticlesByCategoryAsync(string category);
        Task<BlogArticleDto?> GetArticleByIdAsync(int id);
        Task<BlogArticleDto> CreateArticleAsync(CreateBlogArticleDto createDto, int authorId);
        Task<IEnumerable<string>> GetCategoriesAsync();
    }
}