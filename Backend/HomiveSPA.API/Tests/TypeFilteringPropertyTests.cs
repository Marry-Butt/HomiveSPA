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
    /// **Feature: real-estate-listing-website, Property 8: Type filtering returns correct types**
    /// **Validates: Requirements 2.4**
    /// </summary>
    public class TypeFilteringPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;

        public TypeFilteringPropertyTests()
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
        public bool TypeFilteringReturnsCorrectTypes(NonEmptyString title, PositiveInt price)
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
                var cleanTitle = string.IsNullOrWhiteSpace(title.Get) ? "Test Property" : title.Get.Trim();
                var cleanPrice = Math.Max(1, price.Get);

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

                // Create properties of different types
                var houseProperty = new PropertyModel
                {
                    Title = $"{cleanTitle} House",
                    Description = "Test property",
                    Price = cleanPrice,
                    Location = "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                var apartmentProperty = new PropertyModel
                {
                    Title = $"{cleanTitle} Apartment",
                    Description = "Test property",
                    Price = cleanPrice + 1000,
                    Location = "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.Apartment,
                    Bedrooms = 2,
                    Bathrooms = 1,
                    AreaSquareFeet = 1000,
                    UserId = user.Id
                };

                // Create properties
                var createdHouse = testPropertyService.CreatePropertyAsync(houseProperty).Result;
                var createdApartment = testPropertyService.CreatePropertyAsync(apartmentProperty).Result;

                if (createdHouse == null || createdApartment == null) return false;

                // Test filtering by House type
                var searchDto = new PropertySearchDto { Type = PropertyType.House };
                var result = testController.SearchProperties(searchDto).Result;

                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) return false;

                var returnedList = returnedProperties.ToList();

                // Property: All returned properties should match the type filter
                var allMatchType = returnedList.All(p => p.Type == PropertyType.House);
                var hasCorrectCount = returnedList.Count == 1;

                return allMatchType && hasCorrectCount;
            }
            catch
            {
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool NullTypeFilterReturnsAllTypes(NonEmptyString title, PositiveInt price)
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
                var cleanTitle = string.IsNullOrWhiteSpace(title.Get) ? "Test Property" : title.Get.Trim();
                var cleanPrice = Math.Max(1, price.Get);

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

                // Create properties of different types
                var houseProperty = new PropertyModel
                {
                    Title = $"{cleanTitle} House",
                    Description = "Test property",
                    Price = cleanPrice,
                    Location = "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                var apartmentProperty = new PropertyModel
                {
                    Title = $"{cleanTitle} Apartment",
                    Description = "Test property",
                    Price = cleanPrice + 1000,
                    Location = "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.Apartment,
                    Bedrooms = 2,
                    Bathrooms = 1,
                    AreaSquareFeet = 1000,
                    UserId = user.Id
                };

                // Create properties
                var createdHouse = testPropertyService.CreatePropertyAsync(houseProperty).Result;
                var createdApartment = testPropertyService.CreatePropertyAsync(apartmentProperty).Result;

                if (createdHouse == null || createdApartment == null) return false;

                // Act: Search with null type filter (should return all types)
                var searchDto = new PropertySearchDto { Type = null };
                var result = testController.SearchProperties(searchDto).Result;

                // Assert: Should return properties of all types
                var okResult = result.Result as OkObjectResult;
                var returnedProperties = okResult?.Value as IEnumerable<PropertyDto>;

                if (returnedProperties == null) return false;

                var returnedList = returnedProperties.ToList();
                
                // Should return both properties (all types when no filter)
                var hasCorrectCount = returnedList.Count == 2;
                var hasHouse = returnedList.Any(p => p.Type == PropertyType.House);
                var hasApartment = returnedList.Any(p => p.Type == PropertyType.Apartment);

                return hasCorrectCount && hasHouse && hasApartment;
            }
            catch
            {
                return false;
            }
        }

        [Fact]
        public void DebugTypeFilteringTest()
        {
            // Create a fresh database context
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            using var testContext = new HomiveSpaDbContext(options);
            var testPropertyRepository = new PropertyRepository(testContext);
            var testPropertyService = new PropertyService(testPropertyRepository);
            var mockCache = new Mock<Microsoft.Extensions.Caching.Memory.IMemoryCache>();
            var testController = new PropertyController(testPropertyService, mockCache.Object);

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

            // Create properties of different types
            var houseProperty = new PropertyModel
            {
                Title = "Test House",
                Description = "Test property",
                Price = 100000,
                Location = "Test Location",
                City = "Test City",
                ZipCode = "12345",
                Type = PropertyType.House,
                Bedrooms = 3,
                Bathrooms = 2,
                AreaSquareFeet = 1500,
                UserId = user.Id
            };

            var apartmentProperty = new PropertyModel
            {
                Title = "Test Apartment",
                Description = "Test property",
                Price = 80000,
                Location = "Test Location",
                City = "Test City",
                ZipCode = "12345",
                Type = PropertyType.Apartment,
                Bedrooms = 2,
                Bathrooms = 1,
                AreaSquareFeet = 1000,
                UserId = user.Id
            };

            // Create properties
            var createdHouse = testPropertyService.CreatePropertyAsync(houseProperty).Result;
            var createdApartment = testPropertyService.CreatePropertyAsync(apartmentProperty).Result;

            Assert.NotNull(createdHouse);
            Assert.NotNull(createdApartment);

            // Test filtering by House type
            var searchDto = new PropertySearchDto { Type = PropertyType.House };
            var result = testController.SearchProperties(searchDto).Result;

            var okResult = result.Result as OkObjectResult;
            Assert.NotNull(okResult);

            var returnedProperties = okResult.Value as IEnumerable<PropertyDto>;
            Assert.NotNull(returnedProperties);

            var returnedList = returnedProperties.ToList();
            Assert.Single(returnedList);
            Assert.Equal(PropertyType.House, returnedList[0].Type);
            Assert.Equal("Test House", returnedList[0].Title);
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}