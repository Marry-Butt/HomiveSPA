using Xunit;
using FsCheck;
using FsCheck.Xunit;
using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Services;
using HomiveSPA.API.Repositories;
using HomiveSPA.API.Models;
using HomiveSPA.API.Controllers;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Microsoft.Extensions.Caching.Memory;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 2: Property details contain complete information**
    /// **Validates: Requirements 1.2**
    /// </summary>
    public class PropertyDetailsPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;
        private readonly IMemoryCache _cache;

        public PropertyDetailsPropertyTests()
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new HomiveSpaDbContext(options);
            var propertyRepository = new PropertyRepository(_context);
            _propertyService = new PropertyService(propertyRepository);
            _cache = new MemoryCache(new MemoryCacheOptions());
            _controller = new PropertyController(_propertyService, _cache);
        }

        [Property(MaxTest = 100)]
        public bool PropertyDetailsContainCompleteInformation(NonEmptyString title, NonEmptyString description,
            PositiveInt price, NonEmptyString location, NonEmptyString city, NonEmptyString firstName,
            NonEmptyString lastName, NonEmptyString email, PositiveInt bedrooms, PositiveInt bathrooms,
            PositiveInt areaSquareFeet)
        {
            try
            {
                // Clear database to ensure clean state
                _context.Properties.RemoveRange(_context.Properties);
                _context.Users.RemoveRange(_context.Users);
                _context.SaveChanges();

                // Sanitize inputs to ensure they meet validation requirements
                var cleanTitle = SanitizeString(title.Get, "Test Title");
                var cleanDescription = SanitizeString(description.Get, "Test Description");
                var cleanLocation = SanitizeString(location.Get, "Test Location");
                var cleanCity = SanitizeString(city.Get, "Test City");
                var cleanFirstName = SanitizeString(firstName.Get, "John");
                var cleanLastName = SanitizeString(lastName.Get, "Doe");
                var cleanEmail = SanitizeEmail(email.Get);

                // Arrange: Create a user first
                var user = new User
                {
                    Email = cleanEmail,
                    PasswordHash = "hashedpassword",
                    FirstName = cleanFirstName,
                    LastName = cleanLastName,
                    PhoneNumber = "123-456-7890"
                };
                _context.Users.Add(user);
                _context.SaveChanges();

                // Create a property with complete information
                var property = new HomiveSPA.API.Models.Property
                {
                    Title = cleanTitle,
                    Description = cleanDescription,
                    Price = Math.Max(1, price.Get),
                    Location = cleanLocation,
                    City = cleanCity,
                    ZipCode = "12345",
                    Type = PropertyType.House,
                    Bedrooms = Math.Max(1, bedrooms.Get % 10), // Limit to reasonable range
                    Bathrooms = Math.Max(1, bathrooms.Get % 10),
                    AreaSquareFeet = Math.Max(100, areaSquareFeet.Get % 10000), // Reasonable range
                    Latitude = 40.7128, // Valid coordinates
                    Longitude = -74.0060,
                    UserId = user.Id
                };

                // Act: Create property and get property details
                var createdProperty = _propertyService.CreatePropertyAsync(property).Result;
                
                // Add some images after property creation
                var image1 = new PropertyImage
                {
                    FileName = "image1.jpg",
                    FilePath = "/images/image1.jpg",
                    DisplayOrder = 1,
                    PropertyId = createdProperty.Id
                };
                _context.PropertyImages.Add(image1);
                _context.SaveChanges();

                var result = _controller.GetProperty(createdProperty.Id).Result;

                // Assert: Check that the result contains complete information
                var okResult = result.Result as OkObjectResult;
                var propertyDto = okResult?.Value as HomiveSPA.API.DTOs.PropertyDto;

                // Property: Details should include all required fields
                return propertyDto != null &&
                       !string.IsNullOrEmpty(propertyDto.Title) &&
                       !string.IsNullOrEmpty(propertyDto.Description) &&
                       propertyDto.Price > 0 &&
                       !string.IsNullOrEmpty(propertyDto.Location) &&
                       !string.IsNullOrEmpty(propertyDto.City) &&
                       Enum.IsDefined(typeof(PropertyType), propertyDto.Type) &&
                       propertyDto.Bedrooms > 0 &&
                       propertyDto.Bathrooms > 0 &&
                       propertyDto.AreaSquareFeet > 0 &&
                       propertyDto.Images != null &&
                       propertyDto.Latitude != 0 && // Has coordinates for map
                       propertyDto.Longitude != 0 &&
                       !string.IsNullOrEmpty(propertyDto.OwnerName) && // Has contact info
                       !string.IsNullOrEmpty(propertyDto.OwnerEmail);
            }
            catch
            {
                return false;
            }
        }

        private static string SanitizeString(string input, string fallback)
        {
            if (string.IsNullOrWhiteSpace(input))
                return fallback;
            
            // Remove control characters and ensure valid string
            var sanitized = new string(input.Where(c => !char.IsControl(c) || char.IsWhiteSpace(c)).ToArray()).Trim();
            return string.IsNullOrWhiteSpace(sanitized) ? fallback : sanitized;
        }

        private static string SanitizeEmail(string input)
        {
            var baseEmail = SanitizeString(input, "test");
            // Remove invalid email characters and ensure uniqueness
            var cleanEmail = new string(baseEmail.Where(c => char.IsLetterOrDigit(c)).ToArray());
            if (string.IsNullOrWhiteSpace(cleanEmail)) cleanEmail = "test";
            return $"{cleanEmail}{Guid.NewGuid().ToString("N")[..8]}@test.com";
        }

        [Property(MaxTest = 100)]
        public bool NonExistentPropertyReturnsNotFound(PositiveInt nonExistentId)
        {
            try
            {
                // Clear database to ensure clean state
                _context.Properties.RemoveRange(_context.Properties);
                _context.Users.RemoveRange(_context.Users);
                _context.SaveChanges();

                // Use a large ID that definitely doesn't exist
                var largeId = Math.Max(1000000, nonExistentId.Get);
                
                // Act: Try to get a property that doesn't exist
                var result = _controller.GetProperty(largeId).Result;

                // Assert: Should return NotFound
                var notFoundResult = result.Result as NotFoundResult;

                // Property: Non-existent properties should return NotFound
                return notFoundResult != null;
            }
            catch
            {
                return false;
            }
        }

        public void Dispose()
        {
            _cache.Dispose();
            _context.Dispose();
        }
    }
}