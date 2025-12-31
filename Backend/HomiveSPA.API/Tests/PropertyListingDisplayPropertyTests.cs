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
    /// **Feature: real-estate-listing-website, Property 1: Property listings display required information**
    /// **Validates: Requirements 1.1**
    /// </summary>
    public class PropertyListingDisplayPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;
        private readonly IMemoryCache _cache;

        public PropertyListingDisplayPropertyTests()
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

        [Fact]
        public void DebugPropertyListingTest()
        {
            // Clear database to ensure clean state
            _context.Properties.RemoveRange(_context.Properties);
            _context.Users.RemoveRange(_context.Users);
            _context.SaveChanges();

            // Arrange: Create a user first
            var user = new User
            {
                Email = "test@test.com",
                PasswordHash = "hashedpassword",
                FirstName = "John",
                LastName = "Doe",
                PhoneNumber = "123-456-7890"
            };
            _context.Users.Add(user);
            _context.SaveChanges();

            // Create a property with required information
            var property = new HomiveSPA.API.Models.Property
            {
                Title = "Test Title",
                Description = "Test Description",
                Price = 100000,
                Location = "Test Location",
                City = "Test City",
                Type = PropertyType.House,
                Bedrooms = 3,
                Bathrooms = 2,
                AreaSquareFeet = 1500,
                UserId = user.Id
            };

            // Act: Create property and get all properties
            var createdProperty = _propertyService.CreatePropertyAsync(property).Result;
            Assert.NotNull(createdProperty);

            var result = _controller.GetAllProperties().Result;
            Assert.NotNull(result);

            // Assert: Check that the result contains the required information
            var okResult = result.Result as OkObjectResult;
            Assert.NotNull(okResult);
            
            var properties = okResult.Value as IEnumerable<HomiveSPA.API.DTOs.PropertyDto>;
            Assert.NotNull(properties);
            
            var propertyDto = properties.FirstOrDefault(p => p.Id == createdProperty.Id);
            Assert.NotNull(propertyDto);
            Assert.False(string.IsNullOrEmpty(propertyDto.Title));
            Assert.True(propertyDto.Price > 0);
            Assert.False(string.IsNullOrEmpty(propertyDto.Location));
            Assert.True(Enum.IsDefined(typeof(PropertyType), propertyDto.Type));
            Assert.NotNull(propertyDto.Images);
        }

        [Fact]
        public void DebugSimplePropertyTest()
        {
            // Test the exact same logic as the property test but with simple inputs
            var result = PropertyListingsDisplayRequiredInformation(
                NonEmptyString.NewNonEmptyString("a"),
                NonEmptyString.NewNonEmptyString("a"), 
                PositiveInt.NewPositiveInt(1),
                NonEmptyString.NewNonEmptyString("a"),
                NonEmptyString.NewNonEmptyString("a"),
                NonEmptyString.NewNonEmptyString("a"),
                NonEmptyString.NewNonEmptyString("a"),
                NonEmptyString.NewNonEmptyString("a")
            );
            
            Assert.True(result, "Property test should pass with simple inputs");
        }

        [Property(MaxTest = 100)]
        public bool PropertyListingsDisplayRequiredInformation(NonEmptyString title, NonEmptyString description, 
            PositiveInt price, NonEmptyString location, NonEmptyString city, NonEmptyString firstName, 
            NonEmptyString lastName, NonEmptyString email)
        {
            // Create a fresh database context for each test to avoid state issues
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var testContext = new HomiveSpaDbContext(options);
            var testPropertyRepository = new PropertyRepository(testContext);
            var testPropertyService = new PropertyService(testPropertyRepository);
            var testCache = new MemoryCache(new MemoryCacheOptions());
            var testController = new PropertyController(testPropertyService, testCache);

            try
            {

                // Sanitize inputs to ensure they meet validation requirements
                var cleanTitle = SanitizeString(title.Get, "Test Title");
                var cleanDescription = SanitizeString(description.Get, "Test Description");
                var cleanLocation = SanitizeString(location.Get, "Test Location");
                var cleanCity = SanitizeString(city.Get, "Test City");
                var cleanFirstName = SanitizeString(firstName.Get, "John");
                var cleanLastName = SanitizeString(lastName.Get, "Doe");
                var cleanEmail = SanitizeEmail(email.Get);

                // Validate sanitized inputs meet requirements
                if (string.IsNullOrWhiteSpace(cleanTitle) || string.IsNullOrWhiteSpace(cleanDescription) ||
                    string.IsNullOrWhiteSpace(cleanLocation) || string.IsNullOrWhiteSpace(cleanCity) ||
                    string.IsNullOrWhiteSpace(cleanFirstName) || string.IsNullOrWhiteSpace(cleanLastName) ||
                    string.IsNullOrWhiteSpace(cleanEmail))
                {
                    return false;
                }

                // Arrange: Create a user first
                var user = new User
                {
                    Email = cleanEmail,
                    PasswordHash = "hashedpassword",
                    FirstName = cleanFirstName,
                    LastName = cleanLastName,
                    PhoneNumber = "123-456-7890"
                };
                testContext.Users.Add(user);
                testContext.SaveChanges();

                // Create a property with required information
                var property = new HomiveSPA.API.Models.Property
                {
                    Title = cleanTitle,
                    Description = cleanDescription,
                    Price = Math.Max(1, price.Get), // Ensure positive price
                    Location = cleanLocation,
                    City = cleanCity,
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                // Act: Create property and get all properties
                var createdProperty = testPropertyService.CreatePropertyAsync(property).Result;
                
                // Verify property was created successfully
                if (createdProperty == null)
                {
                    testCache.Dispose();
                    return false;
                }

                var result = testController.GetAllProperties().Result;

                // Assert: Check that the result contains the required information
                var okResult = result.Result as OkObjectResult;
                var properties = okResult?.Value as IEnumerable<HomiveSPA.API.DTOs.PropertyDto>;
                var propertyDto = properties?.FirstOrDefault(p => p.Id == createdProperty.Id);

                // Property: Listings should display thumbnail image (Images collection), price, location, and property type
                var testResult = propertyDto != null &&
                       !string.IsNullOrEmpty(propertyDto.Title) &&
                       propertyDto.Price > 0 &&
                       !string.IsNullOrEmpty(propertyDto.Location) &&
                       Enum.IsDefined(typeof(PropertyType), propertyDto.Type) &&
                       propertyDto.Images != null; // Images collection exists (even if empty)
                
                testCache.Dispose();
                return testResult;
            }
            catch (Exception ex)
            {
                // Log the exception for debugging
                System.Diagnostics.Debug.WriteLine($"Property test failed: {ex.Message}");
                testCache.Dispose();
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
            // Use full GUID to ensure uniqueness and add timestamp
            return $"{cleanEmail}{Guid.NewGuid():N}{DateTimeOffset.UtcNow.Ticks}@test.com";
        }

        [Property(MaxTest = 100)]
        public bool EmptyListingReturnsEmptyCollection()
        {
            try
            {
                // Clear database to ensure empty state
                _context.Properties.RemoveRange(_context.Properties);
                _context.Users.RemoveRange(_context.Users);
                _context.SaveChanges();

                // Act: Get all properties when database is empty
                var result = _controller.GetAllProperties().Result;

                // Assert: Should return empty collection, not null
                var okResult = result.Result as OkObjectResult;
                var properties = okResult?.Value as IEnumerable<HomiveSPA.API.DTOs.PropertyDto>;

                // Property: Empty listings should return empty collection
                return properties != null && !properties.Any();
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