using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using HomiveSPA.API.Services;
using HomiveSPA.API.DTOs;
using System.Security.Claims;

namespace HomiveSPA.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BlogController : ControllerBase
    {
        private readonly IBlogService _blogService;

        public BlogController(IBlogService blogService)
        {
            _blogService = blogService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<BlogArticleListDto>>> GetAllArticles()
        {
            try
            {
                var articles = await _blogService.GetAllArticlesAsync();
                return Ok(articles);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving articles", error = ex.Message });
            }
        }

        [HttpGet("category/{category}")]
        public async Task<ActionResult<IEnumerable<BlogArticleListDto>>> GetArticlesByCategory(string category)
        {
            try
            {
                var articles = await _blogService.GetArticlesByCategoryAsync(category);
                return Ok(articles);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving articles by category", error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BlogArticleDto>> GetArticleById(int id)
        {
            try
            {
                var article = await _blogService.GetArticleByIdAsync(id);
                if (article == null)
                {
                    return NotFound(new { message = "Article not found" });
                }
                return Ok(article);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving the article", error = ex.Message });
            }
        }

        [HttpGet("categories")]
        public async Task<ActionResult<IEnumerable<string>>> GetCategories()
        {
            try
            {
                var categories = await _blogService.GetCategoriesAsync();
                return Ok(categories);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving categories", error = ex.Message });
            }
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<BlogArticleDto>> CreateArticle([FromBody] CreateBlogArticleDto createDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(userIdClaim, out int authorId))
                {
                    return Unauthorized(new { message = "Invalid user authentication" });
                }

                var article = await _blogService.CreateArticleAsync(createDto, authorId);
                return CreatedAtAction(nameof(GetArticleById), new { id = article.Id }, article);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating the article", error = ex.Message });
            }
        }
    }
}