using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using HomiveSPA.API.Services;
using HomiveSPA.API.DTOs;
using System.Security.Claims;

namespace HomiveSPA.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ImageController : ControllerBase
    {
        private readonly IImageService _imageService;
        private readonly ILogger<ImageController> _logger;

        public ImageController(IImageService imageService, ILogger<ImageController> logger)
        {
            _imageService = imageService;
            _logger = logger;
        }

        [HttpPost("upload/{propertyId}")]
        [Authorize]
        public async Task<ActionResult<PropertyImageDto>> UploadImage(int propertyId, IFormFile file, [FromForm] int displayOrder = 0)
        {
            try
            {
                var currentUserId = GetCurrentUserId();
                if (currentUserId == 0)
                {
                    return Unauthorized();
                }

                if (!await _imageService.ValidateImageAsync(file))
                {
                    return BadRequest("Invalid image file. Supported formats: JPG, PNG, WebP. Max size: 10MB.");
                }

                var propertyImage = await _imageService.UploadImageAsync(file, propertyId, displayOrder);
                
                var imageDto = new PropertyImageDto
                {
                    Id = propertyImage.Id,
                    FileName = propertyImage.FileName,
                    FilePath = propertyImage.FilePath,
                    DisplayOrder = propertyImage.DisplayOrder
                };

                return CreatedAtAction(nameof(GetImage), new { id = propertyImage.Id }, imageDto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading image for property {PropertyId}", propertyId);
                return StatusCode(500, "An error occurred while uploading the image");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PropertyImageDto>> GetImage(int id)
        {
            try
            {
                var image = await _imageService.GetImageAsync(id);
                if (image == null)
                {
                    return NotFound();
                }

                var imageDto = new PropertyImageDto
                {
                    Id = image.Id,
                    FileName = image.FileName,
                    FilePath = image.FilePath,
                    DisplayOrder = image.DisplayOrder
                };

                return Ok(imageDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving image {ImageId}", id);
                return StatusCode(500, "An error occurred while retrieving the image");
            }
        }

        [HttpGet("property/{propertyId}")]
        public async Task<ActionResult<IEnumerable<PropertyImageDto>>> GetPropertyImages(int propertyId)
        {
            try
            {
                var images = await _imageService.GetPropertyImagesAsync(propertyId);
                var imageDtos = images.Select(img => new PropertyImageDto
                {
                    Id = img.Id,
                    FileName = img.FileName,
                    FilePath = img.FilePath,
                    DisplayOrder = img.DisplayOrder
                }).ToList();

                return Ok(imageDtos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving images for property {PropertyId}", propertyId);
                return StatusCode(500, "An error occurred while retrieving property images");
            }
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<ActionResult> DeleteImage(int id)
        {
            try
            {
                var currentUserId = GetCurrentUserId();
                if (currentUserId == 0)
                {
                    return Unauthorized();
                }

                var success = await _imageService.DeleteImageAsync(id, currentUserId);
                if (!success)
                {
                    return NotFound();
                }

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting image {ImageId}", id);
                return StatusCode(500, "An error occurred while deleting the image");
            }
        }

        [HttpGet("serve/{fileName}")]
        public async Task<ActionResult> ServeImage(string fileName)
        {
            try
            {
                var imageBytes = await _imageService.GetImageBytesAsync(fileName);
                var contentType = GetContentType(fileName);
                
                // Set caching headers
                Response.Headers.CacheControl = "public, max-age=31536000"; // 1 year
                Response.Headers.ETag = $"\"{fileName}\"";
                
                return File(imageBytes, contentType);
            }
            catch (FileNotFoundException)
            {
                return NotFound();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error serving image {FileName}", fileName);
                return StatusCode(500, "An error occurred while serving the image");
            }
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return userIdClaim != null && int.TryParse(userIdClaim.Value, out var userId) ? userId : 0;
        }

        private static string GetContentType(string fileName)
        {
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            return extension switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".webp" => "image/webp",
                _ => "application/octet-stream"
            };
        }
    }
}