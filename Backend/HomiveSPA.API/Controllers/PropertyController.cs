using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Caching.Memory;
using HomiveSPA.API.Services;
using HomiveSPA.API.Models;
using HomiveSPA.API.DTOs;
using System.Security.Claims;

namespace HomiveSPA.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PropertyController : ControllerBase
    {
        private readonly IPropertyService _propertyService;
        private readonly IMemoryCache _cache;

        public PropertyController(IPropertyService propertyService, IMemoryCache cache)
        {
            _propertyService = propertyService;
            _cache = cache;
        }

        [HttpGet]
        [ResponseCache(Duration = 120, Location = ResponseCacheLocation.Any)] // Cache for 2 minutes
        public async Task<ActionResult<IEnumerable<PropertyDto>>> GetAllProperties()
        {
            const string cacheKey = "all_properties";
            
            if (_cache.TryGetValue(cacheKey, out List<PropertyDto>? cachedProperties))
            {
                return Ok(cachedProperties);
            }

            var properties = await _propertyService.GetAllPropertiesAsync();
            var propertyDtos = properties.Select(MapToDto).ToList();
            
            // Cache for 2 minutes
            _cache.Set(cacheKey, propertyDtos, TimeSpan.FromMinutes(2));
            
            return Ok(propertyDtos);
        }

        [HttpGet("{id}")]
        [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)] // Cache for 5 minutes
        public async Task<ActionResult<PropertyDto>> GetProperty(int id)
        {
            var cacheKey = $"property_{id}";
            
            if (_cache.TryGetValue(cacheKey, out PropertyDto? cachedProperty))
            {
                return Ok(cachedProperty);
            }

            var property = await _propertyService.GetPropertyByIdAsync(id);
            if (property == null)
            {
                return NotFound();
            }

            var propertyDto = MapToDto(property);
            
            // Cache for 5 minutes
            _cache.Set(cacheKey, propertyDto, TimeSpan.FromMinutes(5));

            return Ok(propertyDto);
        }

        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<PropertyDto>>> SearchProperties([FromQuery] PropertySearchDto searchDto)
        {
            var properties = await _propertyService.SearchPropertiesAsync(
                searchDto.Location, 
                searchDto.MinPrice, 
                searchDto.MaxPrice, 
                searchDto.Type);
            
            var propertyDtos = properties.Select(MapToDto).ToList();
            return Ok(propertyDtos);
        }

        [HttpGet("user/{userId}")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<PropertyDto>>> GetUserProperties(int userId)
        {
            var currentUserId = GetCurrentUserId();
            if (currentUserId != userId)
            {
                return Forbid();
            }

            var properties = await _propertyService.GetPropertiesByUserIdAsync(userId);
            var propertyDtos = properties.Select(MapToDto).ToList();
            return Ok(propertyDtos);
        }

        [HttpPost]
        [Authorize]
        public async Task<ActionResult<PropertyDto>> CreateProperty(CreatePropertyDto createDto)
        {
            var currentUserId = GetCurrentUserId();
            if (currentUserId == 0)
            {
                return Unauthorized();
            }

            var property = new Property
            {
                Title = createDto.Title,
                Description = createDto.Description,
                Price = createDto.Price,
                Location = createDto.Location,
                City = createDto.City,
                ZipCode = createDto.ZipCode,
                Type = createDto.Type,
                Bedrooms = createDto.Bedrooms,
                Bathrooms = createDto.Bathrooms,
                AreaSquareFeet = createDto.AreaSquareFeet,
                Latitude = createDto.Latitude,
                Longitude = createDto.Longitude,
                UserId = currentUserId
            };

            try
            {
                var createdProperty = await _propertyService.CreatePropertyAsync(property);
                
                // Invalidate cache when new property is created
                _cache.Remove("all_properties");
                
                return CreatedAtAction(nameof(GetProperty), new { id = createdProperty.Id }, MapToDto(createdProperty));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<ActionResult<PropertyDto>> UpdateProperty(int id, UpdatePropertyDto updateDto)
        {
            var currentUserId = GetCurrentUserId();
            if (currentUserId == 0)
            {
                return Unauthorized();
            }

            var existingProperty = await _propertyService.GetPropertyByIdAsync(id);
            if (existingProperty == null)
            {
                return NotFound();
            }

            if (existingProperty.UserId != currentUserId)
            {
                return Forbid();
            }

            existingProperty.Title = updateDto.Title;
            existingProperty.Description = updateDto.Description;
            existingProperty.Price = updateDto.Price;
            existingProperty.Location = updateDto.Location;
            existingProperty.City = updateDto.City;
            existingProperty.ZipCode = updateDto.ZipCode;
            existingProperty.Type = updateDto.Type;
            existingProperty.Bedrooms = updateDto.Bedrooms;
            existingProperty.Bathrooms = updateDto.Bathrooms;
            existingProperty.AreaSquareFeet = updateDto.AreaSquareFeet;
            existingProperty.Latitude = updateDto.Latitude;
            existingProperty.Longitude = updateDto.Longitude;

            try
            {
                var updatedProperty = await _propertyService.UpdatePropertyAsync(existingProperty);
                
                // Invalidate cache when property is updated
                _cache.Remove("all_properties");
                _cache.Remove($"property_{id}");
                
                return Ok(MapToDto(updatedProperty));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<ActionResult> DeleteProperty(int id)
        {
            var currentUserId = GetCurrentUserId();
            if (currentUserId == 0)
            {
                return Unauthorized();
            }

            var success = await _propertyService.DeletePropertyAsync(id, currentUserId);
            if (!success)
            {
                return NotFound();
            }

            // Invalidate cache when property is deleted
            _cache.Remove("all_properties");
            _cache.Remove($"property_{id}");

            return NoContent();
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return userIdClaim != null && int.TryParse(userIdClaim.Value, out var userId) ? userId : 0;
        }

        private static PropertyDto MapToDto(Property property)
        {
            return new PropertyDto
            {
                Id = property.Id,
                Title = property.Title,
                Description = property.Description,
                Price = property.Price,
                Location = property.Location,
                City = property.City,
                ZipCode = property.ZipCode,
                Type = property.Type,
                Bedrooms = property.Bedrooms,
                Bathrooms = property.Bathrooms,
                AreaSquareFeet = property.AreaSquareFeet,
                Latitude = property.Latitude,
                Longitude = property.Longitude,
                CreatedDate = property.CreatedDate,
                UpdatedDate = property.UpdatedDate,
                UserId = property.UserId,
                OwnerName = $"{property.Owner?.FirstName} {property.Owner?.LastName}".Trim(),
                OwnerEmail = property.Owner?.Email ?? string.Empty,
                OwnerPhone = property.Owner?.PhoneNumber,
                Images = property.Images?.Select(img => new PropertyImageDto
                {
                    Id = img.Id,
                    FileName = img.FileName,
                    FilePath = img.FilePath,
                    DisplayOrder = img.DisplayOrder
                }).ToList() ?? new List<PropertyImageDto>()
            };
        }
    }
}