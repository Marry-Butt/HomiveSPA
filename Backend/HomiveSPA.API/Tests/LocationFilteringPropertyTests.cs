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
using HomiveSPA.API.DTOs;
using PropertyModel = HomiveSPA.API.Models.Property;
using Moq;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 6: Location filtering returns matching properties**
    /// **Validates: Requirements 2.2**
    /// </summary>
    public class LocationFilteringPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;

        public LocationFilteringPropertyTests()
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new HomiveSpaDbContext(options);
            var propertyRepository = new PropertyRepository(_context);
            _propertyService = new PropertyService(propertyRepository);
            var mockCache = new Mock<Microsoft.Extensions.Caching.Memory.IMemoryCache>();
            _controller = new PropertyController(_propertyService, mockCache.Object);
        }

        [Property(MaxTest = 100)]
        public bool LocationFilteringReturnsMatchingProperties(NonEmptyString searchLocation, 
            NonEmptyString matchingCity, NonEmptyString matchingLocation, NonEmptyString matchingZipCode,
            NonEmptyString nonMatchingCity, NonEmptyString nonMatchingLocation, NonEmptyString nonMatchingZipCode)
        {
            // Create a fresh database context for each test to avoid state issues
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var testContext = new HomiveSpaDbContext(options);
            var testPropertyRepository = new PropertyRepository(testContext);
            var testPropertyService = new PropertyService(testPropertyRepository);
            var mockCache = new Mock<Microsoft.Extensions.Caching.Memory.IMemoryCache>();
            var testController = new PropertyController(testPropertyService, mockCache.Object);

            try
            {
                // Sanitize inputs
                var cleanSearchLocation = string.IsNullOrWhiteSpace(searchLocation.Get) ? "TestSearch" : searchLocation.Get.Trim();
                // Ensure matching values actually contain the search term
                var cleanMatchingCity = string.IsNullOrWhiteSpace(matchingCity.Get) ? cleanSearchLocation : (matchingCity.Get.Trim() + cleanSearchLocation);
                var cleanMatchingLocation = string.IsNullOrWhiteSpace(matchingLocation.Get) ? cleanSearchLocation : (matchingLocation.Get.Trim() + cleanSearchLocation);
                var cleanMatchingZipCode = string.IsNullOrWhiteSpace(matchingZipCode.Get) ? cleanSearchLocation : (matchingZipCode.Get.Trim() + cleanSearchLocation);
                var cleanNonMatchingCity = string.IsNullOrWhiteSpace(nonMatchingCity.Get) ? "NonMatch" : nonMatchingCity.Get.Trim();
                var cleanNonMatchingLocation = string.IsNullOrWhiteSpace(nonMatchingLocation.Get) ? "NonMatch" : nonMatchingLocation.Get.Trim();
                var cleanNonMatchingZipCode = string.IsNullOrWhiteSpace(nonMatchingZipCode.Get) ? "NonMatch" : nonMatchingZipCode.Get.Trim();

                // Ensure non-matching values don't contain the search term
                if (cleanNonMatchingCity.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase))
                    cleanNonMatchingCity = "DifferentCity";
                if (cleanNonMatchingLocation.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase))
                    cleanNonMatchingLocation = "DifferentLocation";
                if (cleanNonMatchingZipCode.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase))
                    cleanNonMatchingZipCode = "99999";

                // Create a test user
                var user = new User
                {
                    Email = "test@example.com",
                    PasswordHash = "hashedpassword",
                    FirstName = "Test",
                    LastName = "User",
                    PhoneNumber = "123-456-7890"
                };
                testContext.Users.Add(user);
                testContext.SaveChanges();

                // Create properties that should match the location filter
                var matchingProperties = new List<HomiveSPA.API.Models.Property>
                {
                    new HomiveSPA.API.Models.Property
                    {
                        Title = "Matching Property 1",
                        Description = "Test property",
                        Price = 100000,
                        Location = cleanMatchingLocation,
                        City = "OtherCity",
                        ZipCode = "12345",
                        Type = PropertyType.House,
                        Bedrooms = 3,
                        Bathrooms = 2,
                        AreaSquareFeet = 1500,
                        UserId = user.Id
                    },
                    new HomiveSPA.API.Models.Property
                    {
                        Title = "Matching Property 2",
                        Description = "Test property",
                        Price = 200000,
                        Location = "OtherLocation",
                        City = cleanMatchingCity,
                        ZipCode = "54321",
                        Type = PropertyType.Apartment,
                        Bedrooms = 2,
                        Bathrooms = 1,
                        AreaSquareFeet = 1000,
                        UserId = user.Id
                    },
                    new HomiveSPA.API.Models.Property
                    {
                        Title = "Matching Property 3",
                        Description = "Test property",
                        Price = 150000,
                        Location = "AnotherLocation",
                        City = "AnotherCity",
                        ZipCode = cleanMatchingZipCode,
                        Type = PropertyType.Plot,
                        Bedrooms = 0,
                        Bathrooms = 0,
                        AreaSquareFeet = 5000,
                        UserId = user.Id
                    }
                };

                // Create properties that should NOT match the location filter
                var nonMatchingProperties = new List<HomiveSPA.API.Models.Property>
                {
                    new HomiveSPA.API.Models.Property
                    {
                        Title = "Non-Matching Property 1",
                        Description = "Test property",
                        Price = 300000,
                        Location = cleanNonMatchingLocation,
                        City = cleanNonMatchingCity,
                        ZipCode = cleanNonMatchingZipCode,
                        Type = PropertyType.House,
                        Bedrooms = 4,
                        Bathrooms = 3,
                        AreaSquareFeet = 2000,
                        UserId = user.Id
                    }
                };

                // Add all properties to database
                foreach (var property in matchingProperties.Concat(nonMatchingProperties))
                {
                    var created = testPropertyService.CreatePropertyAsync(property).Result;
                    if (created == null) return false;
                }

                // Act: Search with location filter
                var searchDto = new PropertySearchDto { Location = cleanSearchLocation };
                var result = testController.SearchProperties(searchDto).Result;

                // Assert: Check that only matching properties are returned
                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) return false;

                var returnedList = returnedProperties.ToList();

                // Property: All returned properties should match the location filter
                // (contain the search term in Location, City, or ZipCode)
                var allMatch = returnedList.All(p => 
                    (p.Location?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.City?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.ZipCode?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true));

                // Verify that we got the expected matching properties
                var expectedMatchCount = matchingProperties.Count;
                var actualMatchCount = returnedList.Count;

                // Cleanup
                testContext.Properties.RemoveRange(testContext.Properties);
                testContext.Users.Remove(user);
                testContext.SaveChanges();

                return allMatch && actualMatchCount == expectedMatchCount;
            }
            catch
            {
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool EmptyLocationFilterReturnsAllProperties(NonEmptyString title, PositiveInt price)
        {
            // Create a fresh database context for each test to avoid state issues
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var testContext = new HomiveSpaDbContext(options);
            var testPropertyRepository = new PropertyRepository(testContext);
            var testPropertyService = new PropertyService(testPropertyRepository);
            var mockCache = new Mock<Microsoft.Extensions.Caching.Memory.IMemoryCache>();
            var testController = new PropertyController(testPropertyService, mockCache.Object);

            try
            {
                // Sanitize inputs and handle edge cases
                var cleanTitle = string.IsNullOrWhiteSpace(title.Get) ? "Test Property" : title.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                if (string.IsNullOrWhiteSpace(cleanTitle)) cleanTitle = "Test Property";

                // Create a test user
                var user = new User
                {
                    Email = $"test{Guid.NewGuid():N}@example.com",
                    PasswordHash = "hashedpassword",
                    FirstName = "Test",
                    LastName = "User",
                    PhoneNumber = "123-456-7890"
                };
                testContext.Users.Add(user);
                testContext.SaveChanges();

                // Create a test property
                var property = new PropertyModel
                {
                    Title = cleanTitle,
                    Description = "Test description",
                    Price = Math.Max(1, price.Get),
                    Location = "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                var created = testPropertyService.CreatePropertyAsync(property).Result;
                if (created == null) return false;

                // Act: Search with empty/null location filter
                var searchDto = new PropertySearchDto { Location = null };
                var result = testController.SearchProperties(searchDto).Result;

                // Assert: Should return all properties
                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) return false;

                var returnedList = returnedProperties.ToList();
                var hasProperty = returnedList.Any(p => p.Id == created.Id);

                // Cleanup
                testContext.Properties.Remove(created);
                testContext.Users.Remove(user);
                testContext.SaveChanges();

                return hasProperty;
            }
            catch
            {
                return false;
            }
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}