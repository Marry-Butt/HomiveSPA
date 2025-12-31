using HomiveSPA.API.DTOs;
using HomiveSPA.API.Models;
using HomiveSPA.API.Repositories;

namespace HomiveSPA.API.Services
{
    public class BlogService : IBlogService
    {
        private readonly IBlogRepository _blogRepository;

        public BlogService(IBlogRepository blogRepository)
        {
            _blogRepository = blogRepository;
        }

        public async Task<IEnumerable<BlogArticleListDto>> GetAllArticlesAsync()
        {
            var articles = await _blogRepository.GetAllPublishedArticlesAsync();
            return articles.Select(MapToListDto);
        }

        public async Task<IEnumerable<BlogArticleListDto>> GetArticlesByCategoryAsync(string category)
        {
            var articles = await _blogRepository.GetArticlesByCategoryAsync(category);
            return articles.Select(MapToListDto);
        }

        public async Task<BlogArticleDto?> GetArticleByIdAsync(int id)
        {
            var article = await _blogRepository.GetArticleByIdAsync(id);
            return article != null ? MapToDto(article) : null;
        }

        public async Task<BlogArticleDto> CreateArticleAsync(CreateBlogArticleDto createDto, int authorId)
        {
            var article = new BlogArticle
            {
                Title = createDto.Title,
                Summary = createDto.Summary,
                Content = createDto.Content,
                Category = createDto.Category,
                Tags = createDto.Tags,
                ImageUrl = createDto.ImageUrl,
                IsPublished = createDto.IsPublished,
                AuthorId = authorId
            };

            var createdArticle = await _blogRepository.CreateArticleAsync(article);
            
            // Reload with author information
            var articleWithAuthor = await _blogRepository.GetArticleByIdAsync(createdArticle.Id);
            return MapToDto(articleWithAuthor!);
        }

        public async Task<IEnumerable<string>> GetCategoriesAsync()
        {
            return await _blogRepository.GetCategoriesAsync();
        }

        private static BlogArticleListDto MapToListDto(BlogArticle article)
        {
            return new BlogArticleListDto
            {
                Id = article.Id,
                Title = article.Title,
                Summary = article.Summary,
                Category = article.Category,
                ImageUrl = article.ImageUrl,
                PublishedDate = article.PublishedDate,
                AuthorName = $"{article.Author.FirstName} {article.Author.LastName}".Trim()
            };
        }

        private static BlogArticleDto MapToDto(BlogArticle article)
        {
            return new BlogArticleDto
            {
                Id = article.Id,
                Title = article.Title,
                Summary = article.Summary,
                Content = article.Content,
                Category = article.Category,
                Tags = article.Tags,
                ImageUrl = article.ImageUrl,
                PublishedDate = article.PublishedDate,
                AuthorName = $"{article.Author.FirstName} {article.Author.LastName}".Trim()
            };
        }
    }
}