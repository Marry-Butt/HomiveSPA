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
using Microsoft.Extensions.Caching.Memory;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 9: Combined filters satisfy all criteria**
    /// **Validates: Requirements 2.5**
    /// </summary>
    public class CombinedFiltersPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;
        private readonly IMemoryCache _cache;

        public CombinedFiltersPropertyTests()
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
        public bool CombinedFiltersReturnOnlyMatchingProperties(
            NonEmptyString searchLocation,
            PositiveInt minPrice,
            PositiveInt maxPrice,
            PropertyType filterType)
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
                // Sanitize inputs and ensure valid ranges
                var cleanSearchLocation = string.IsNullOrWhiteSpace(searchLocation.Get) ? "TestCity" : searchLocation.Get.Trim();
                var cleanMinPrice = Math.Max(1, minPrice.Get);
                var cleanMaxPrice = Math.Max(cleanMinPrice + 1000, maxPrice.Get);
                
                // Skip edge case where min and max are too close
                if (cleanMaxPrice - cleanMinPrice < 500)
                {
                    cleanMaxPrice = cleanMinPrice + 1000;
                }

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

                // Create properties that match ALL filter criteria
                var matchingProperties = new List<PropertyModel>
                {
                    new PropertyModel
                    {
                        Title = "Matching Property 1",
                        Description = "Test property",
                        Price = cleanMinPrice + 100, // Within price range
                        Location = cleanSearchLocation, // Matches location
                        City = "TestCity",
                        ZipCode = "12345",
                        Type = filterType, // Matches type
                        Bedrooms = 3,
                        Bathrooms = 2,
                        AreaSquareFeet = 1500,
                        UserId = user.Id
                    },
                    new PropertyModel
                    {
                        Title = "Matching Property 2",
                        Description = "Test property",
                        Price = cleanMaxPrice - 100, // Within price range
                        Location = "OtherLocation",
                        City = cleanSearchLocation, // Matches location in city
                        ZipCode = "54321",
                        Type = filterType, // Matches type
                        Bedrooms = 2,
                        Bathrooms = 1,
                        AreaSquareFeet = 1000,
                        UserId = user.Id
                    }
                };

                // Create properties that fail at least one filter criterion
                var nonMatchingProperties = new List<PropertyModel>
                {
                    // Fails location filter
                    new PropertyModel
                    {
                        Title = "Non-Matching Location",
                        Description = "Test property",
                        Price = cleanMinPrice + 200, // Within price range
                        Location = "DifferentLocation",
                        City = "DifferentCity",
                        ZipCode = "99999",
                        Type = filterType, // Matches type
                        Bedrooms = 3,
                        Bathrooms = 2,
                        AreaSquareFeet = 1500,
                        UserId = user.Id
                    },
                    // Fails price filter (too low)
                    new PropertyModel
                    {
                        Title = "Non-Matching Price Low",
                        Description = "Test property",
                        Price = cleanMinPrice - 1000, // Below price range
                        Location = cleanSearchLocation, // Matches location
                        City = "TestCity",
                        ZipCode = "12345",
                        Type = filterType, // Matches type
                        Bedrooms = 2,
                        Bathrooms = 1,
                        AreaSquareFeet = 1200,
                        UserId = user.Id
                    },
                    // Fails price filter (too high)
                    new PropertyModel
                    {
                        Title = "Non-Matching Price High",
                        Description = "Test property",
                        Price = cleanMaxPrice + 1000, // Above price range
                        Location = cleanSearchLocation, // Matches location
                        City = "TestCity",
                        ZipCode = "12345",
                        Type = filterType, // Matches type
                        Bedrooms = 4,
                        Bathrooms = 3,
                        AreaSquareFeet = 2000,
                        UserId = user.Id
                    },
                    // Fails type filter
                    new PropertyModel
                    {
                        Title = "Non-Matching Type",
                        Description = "Test property",
                        Price = cleanMinPrice + 300, // Within price range
                        Location = cleanSearchLocation, // Matches location
                        City = "TestCity",
                        ZipCode = "12345",
                        Type = GetDifferentPropertyType(filterType), // Different type
                        Bedrooms = 3,
                        Bathrooms = 2,
                        AreaSquareFeet = 1600,
                        UserId = user.Id
                    }
                };

                // Add all properties to database
                foreach (var property in matchingProperties.Concat(nonMatchingProperties))
                {
                    var created = testPropertyService.CreatePropertyAsync(property).Result;
                    if (created == null) 
                    {
                        testCache.Dispose();
                        return false;
                    }
                }

                // Act: Search with combined filters
                var searchDto = new PropertySearchDto 
                { 
                    Location = cleanSearchLocation,
                    MinPrice = cleanMinPrice,
                    MaxPrice = cleanMaxPrice,
                    Type = filterType
                };
                var result = testController.SearchProperties(searchDto).Result;

                // Assert: Check that only properties matching ALL criteria are returned
                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) 
                {
                    testCache.Dispose();
                    return false;
                }

                var returnedList = returnedProperties.ToList();

                // Property: All returned properties should satisfy ALL filter criteria
                var allSatisfyLocationFilter = returnedList.All(p => 
                    (p.Location?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.City?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.ZipCode?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true));

                var allSatisfyPriceFilter = returnedList.All(p => 
                    p.Price >= cleanMinPrice && p.Price <= cleanMaxPrice);

                var allSatisfyTypeFilter = returnedList.All(p => 
                    p.Type == filterType);

                // Verify that we got the expected matching properties (should be exactly the matching ones)
                var expectedMatchCount = matchingProperties.Count;
                var actualMatchCount = returnedList.Count;

                testCache.Dispose();
                return allSatisfyLocationFilter && allSatisfyPriceFilter && allSatisfyTypeFilter && 
                       actualMatchCount == expectedMatchCount;
            }
            catch
            {
                testCache.Dispose();
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool PartialFiltersStillApplyCorrectly(
            NonEmptyString searchLocation,
            PositiveInt minPrice)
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
                // Test with only location and min price filters (no max price, no type)
                var cleanSearchLocation = string.IsNullOrWhiteSpace(searchLocation.Get) ? "TestCity" : searchLocation.Get.Trim();
                var cleanMinPrice = Math.Max(1, minPrice.Get);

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

                // Create properties that match the partial filters
                var matchingProperty = new PropertyModel
                {
                    Title = "Matching Property",
                    Description = "Test property",
                    Price = cleanMinPrice + 1000, // Above min price
                    Location = cleanSearchLocation, // Matches location
                    City = "TestCity",
                    ZipCode = "12345",
                    Type = PropertyType.House, // Any type should work
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                // Create property that fails location filter
                var nonMatchingProperty = new PropertyModel
                {
                    Title = "Non-Matching Property",
                    Description = "Test property",
                    Price = cleanMinPrice + 500, // Above min price
                    Location = "DifferentLocation",
                    City = "DifferentCity",
                    ZipCode = "99999",
                    Type = PropertyType.Apartment,
                    Bedrooms = 2,
                    Bathrooms = 1,
                    AreaSquareFeet = 1200,
                    UserId = user.Id
                };

                var createdMatching = testPropertyService.CreatePropertyAsync(matchingProperty).Result;
                var createdNonMatching = testPropertyService.CreatePropertyAsync(nonMatchingProperty).Result;
                
                if (createdMatching == null || createdNonMatching == null) 
                {
                    testCache.Dispose();
                    return false;
                }

                // Act: Search with partial filters (location and min price only)
                var searchDto = new PropertySearchDto 
                { 
                    Location = cleanSearchLocation,
                    MinPrice = cleanMinPrice,
                    MaxPrice = null, // No max price filter
                    Type = null // No type filter
                };
                var result = testController.SearchProperties(searchDto).Result;

                // Assert
                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) 
                {
                    testCache.Dispose();
                    return false;
                }

                var returnedList = returnedProperties.ToList();

                // Should contain the matching property but not the non-matching one
                var hasMatchingProperty = returnedList.Any(p => p.Id == createdMatching.Id);
                var hasNonMatchingProperty = returnedList.Any(p => p.Id == createdNonMatching.Id);

                // All returned properties should still satisfy the applied filters
                var allSatisfyLocationFilter = returnedList.All(p => 
                    (p.Location?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.City?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true) ||
                    (p.ZipCode?.Contains(cleanSearchLocation, StringComparison.OrdinalIgnoreCase) == true));

                var allSatisfyPriceFilter = returnedList.All(p => p.Price >= cleanMinPrice);

                testCache.Dispose();
                return hasMatchingProperty && !hasNonMatchingProperty && 
                       allSatisfyLocationFilter && allSatisfyPriceFilter;
            }
            catch
            {
                testCache.Dispose();
                return false;
            }
        }

        private static PropertyType GetDifferentPropertyType(PropertyType currentType)
        {
            return currentType switch
            {
                PropertyType.House => PropertyType.Apartment,
                PropertyType.Apartment => PropertyType.Plot,
                PropertyType.Plot => PropertyType.House,
                _ => PropertyType.House
            };
        }

        public void Dispose()
        {
            _cache.Dispose();
            _context.Dispose();
        }
    }
}