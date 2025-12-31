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
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Caching.Memory;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 22: Property edits persist changes**
    /// **Validates: Requirements 6.5**
    /// </summary>
    public class PropertyEditsPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IPropertyService _propertyService;
        private readonly PropertyController _controller;
        private readonly IMemoryCache _cache;

        public PropertyEditsPropertyTests()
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
        public bool PropertyEditsPersistChanges(NonEmptyString originalTitle, NonEmptyString newTitle,
            NonEmptyString originalDescription, NonEmptyString newDescription, PositiveInt originalPrice,
            PositiveInt newPrice, NonEmptyString location, NonEmptyString city, NonEmptyString firstName,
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
                var cleanOriginalTitle = string.IsNullOrWhiteSpace(originalTitle.Get) ? "Original Title" : originalTitle.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanNewTitle = string.IsNullOrWhiteSpace(newTitle.Get) ? "New Title" : newTitle.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanOriginalDescription = string.IsNullOrWhiteSpace(originalDescription.Get) ? "Original Description" : originalDescription.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanNewDescription = string.IsNullOrWhiteSpace(newDescription.Get) ? "New Description" : newDescription.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                
                // Ensure new values are actually different from original values
                if (cleanNewTitle == cleanOriginalTitle) cleanNewTitle = cleanOriginalTitle + " Updated";
                if (cleanNewDescription == cleanOriginalDescription) cleanNewDescription = cleanOriginalDescription + " Updated";
                var cleanLocation = string.IsNullOrWhiteSpace(location.Get) ? "Test Location" : location.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanCity = string.IsNullOrWhiteSpace(city.Get) ? "Test City" : city.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanFirstName = string.IsNullOrWhiteSpace(firstName.Get) ? "John" : firstName.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanLastName = string.IsNullOrWhiteSpace(lastName.Get) ? "Doe" : lastName.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanEmail = string.IsNullOrWhiteSpace(email.Get) ? "test" : email.Get.Replace("@", "").Replace(".", "").Replace("\n", "").Replace("\r", "").Trim();
                if (string.IsNullOrWhiteSpace(cleanEmail)) cleanEmail = "test";

                // Arrange: Create a user first
                var user = new User
                {
                    Email = $"{cleanEmail}@test.com",
                    PasswordHash = "hashedpassword",
                    FirstName = cleanFirstName,
                    LastName = cleanLastName,
                    PhoneNumber = "123-456-7890"
                };
                testContext.Users.Add(user);
                testContext.SaveChanges();

                // Create original property
                var originalProperty = new HomiveSPA.API.Models.Property
                {
                    Title = cleanOriginalTitle,
                    Description = cleanOriginalDescription,
                    Price = Math.Max(1, originalPrice.Get),
                    Location = cleanLocation,
                    City = cleanCity,
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user.Id
                };

                // Mock authentication for the controller
                var claims = new List<Claim>
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
                };
                var identity = new ClaimsIdentity(claims, "Test");
                var principal = new ClaimsPrincipal(identity);
                testController.ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext { User = principal }
                };

                // Act: Create property, then update it
                var createdProperty = testPropertyService.CreatePropertyAsync(originalProperty).Result;
                
                var updateDto = new HomiveSPA.API.DTOs.UpdatePropertyDto
                {
                    Title = cleanNewTitle,
                    Description = cleanNewDescription,
                    Price = Math.Max(1, newPrice.Get),
                    Location = cleanLocation,
                    City = cleanCity,
                    Type = PropertyType.Apartment, // Change type
                    Bedrooms = 4, // Change bedrooms
                    Bathrooms = 3, // Change bathrooms
                    AreaSquareFeet = 2000 // Change area
                };

                var updateResult = testController.UpdateProperty(createdProperty.Id, updateDto).Result;
                
                // Get the updated property to verify changes
                var getResult = testController.GetProperty(createdProperty.Id).Result;

                // Assert: Check that changes were persisted
                var updateOkResult = updateResult.Result as OkObjectResult;
                var updatedPropertyDto = updateOkResult?.Value as HomiveSPA.API.DTOs.PropertyDto;

                var getOkResult = getResult.Result as OkObjectResult;
                var retrievedPropertyDto = getOkResult?.Value as HomiveSPA.API.DTOs.PropertyDto;

                // Property: Edits should persist all changes
                var changesPersistedInUpdate = updatedPropertyDto != null &&
                                             updatedPropertyDto.Title == cleanNewTitle &&
                                             updatedPropertyDto.Description == cleanNewDescription &&
                                             updatedPropertyDto.Price == Math.Max(1, newPrice.Get) &&
                                             updatedPropertyDto.Type == PropertyType.Apartment &&
                                             updatedPropertyDto.Bedrooms == 4 &&
                                             updatedPropertyDto.Bathrooms == 3 &&
                                             updatedPropertyDto.AreaSquareFeet == 2000;

                var changesPersistedInRetrieval = retrievedPropertyDto != null &&
                                                 retrievedPropertyDto.Title == cleanNewTitle &&
                                                 retrievedPropertyDto.Description == cleanNewDescription &&
                                                 retrievedPropertyDto.Price == Math.Max(1, newPrice.Get) &&
                                                 retrievedPropertyDto.Type == PropertyType.Apartment &&
                                                 retrievedPropertyDto.Bedrooms == 4 &&
                                                 retrievedPropertyDto.Bathrooms == 3 &&
                                                 retrievedPropertyDto.AreaSquareFeet == 2000;

                // Verify UpdatedDate was changed
                var updatedDateChanged = retrievedPropertyDto != null &&
                                       retrievedPropertyDto.UpdatedDate > retrievedPropertyDto.CreatedDate;

                testCache.Dispose();
                return changesPersistedInUpdate && changesPersistedInRetrieval && updatedDateChanged;
            }
            catch
            {
                testCache.Dispose();
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool UnauthorizedEditsFail(NonEmptyString title, NonEmptyString description, PositiveInt price,
            NonEmptyString location, NonEmptyString city, NonEmptyString firstName1, NonEmptyString lastName1,
            NonEmptyString email1, NonEmptyString firstName2, NonEmptyString lastName2, NonEmptyString email2)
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
                // Sanitize inputs
                var cleanTitle = string.IsNullOrWhiteSpace(title.Get) ? "Test Title" : title.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanDescription = string.IsNullOrWhiteSpace(description.Get) ? "Test Description" : description.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanLocation = string.IsNullOrWhiteSpace(location.Get) ? "Test Location" : location.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanCity = string.IsNullOrWhiteSpace(city.Get) ? "Test City" : city.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanFirstName1 = string.IsNullOrWhiteSpace(firstName1.Get) ? "John" : firstName1.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanLastName1 = string.IsNullOrWhiteSpace(lastName1.Get) ? "Doe" : lastName1.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanFirstName2 = string.IsNullOrWhiteSpace(firstName2.Get) ? "Jane" : firstName2.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanLastName2 = string.IsNullOrWhiteSpace(lastName2.Get) ? "Smith" : lastName2.Get.Trim().Replace("\n", " ").Replace("\r", " ");
                var cleanEmail1 = string.IsNullOrWhiteSpace(email1.Get) ? "test1" : email1.Get.Replace("@", "").Replace(".", "").Replace("\n", "").Replace("\r", "").Trim();
                var cleanEmail2 = string.IsNullOrWhiteSpace(email2.Get) ? "test2" : email2.Get.Replace("@", "").Replace(".", "").Replace("\n", "").Replace("\r", "").Trim();
                if (string.IsNullOrWhiteSpace(cleanEmail1)) cleanEmail1 = "test1";
                if (string.IsNullOrWhiteSpace(cleanEmail2)) cleanEmail2 = "test2";
                if (cleanEmail1 == cleanEmail2) cleanEmail2 = cleanEmail1 + "2";

                // Arrange: Create two users
                var user1 = new User
                {
                    Email = $"{cleanEmail1}@test1.com",
                    PasswordHash = "hashedpassword",
                    FirstName = cleanFirstName1,
                    LastName = cleanLastName1,
                    PhoneNumber = "123-456-7890"
                };

                var user2 = new User
                {
                    Email = $"{cleanEmail2}@test2.com",
                    PasswordHash = "hashedpassword",
                    FirstName = cleanFirstName2,
                    LastName = cleanLastName2,
                    PhoneNumber = "123-456-7891"
                };

                testContext.Users.AddRange(user1, user2);
                testContext.SaveChanges();

                // Create property owned by user1
                var property = new HomiveSPA.API.Models.Property
                {
                    Title = cleanTitle,
                    Description = cleanDescription,
                    Price = Math.Max(1, price.Get),
                    Location = cleanLocation,
                    City = cleanCity,
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500,
                    UserId = user1.Id
                };

                var createdProperty = testPropertyService.CreatePropertyAsync(property).Result;

                // Mock authentication for user2 (different user)
                var claims = new List<Claim>
                {
                    new Claim(ClaimTypes.NameIdentifier, user2.Id.ToString())
                };
                var identity = new ClaimsIdentity(claims, "Test");
                var principal = new ClaimsPrincipal(identity);
                testController.ControllerContext = new ControllerContext
                {
                    HttpContext = new DefaultHttpContext { User = principal }
                };

                // Act: Try to update property as user2
                var updateDto = new HomiveSPA.API.DTOs.UpdatePropertyDto
                {
                    Title = "Unauthorized Edit",
                    Description = cleanDescription,
                    Price = Math.Max(1, price.Get),
                    Location = cleanLocation,
                    City = cleanCity,
                    Type = PropertyType.House,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1500
                };

                var updateResult = testController.UpdateProperty(createdProperty.Id, updateDto).Result;

                // Assert: Should return Forbid
                var forbidResult = updateResult.Result as ForbidResult;

                // Property: Unauthorized edits should fail
                testCache.Dispose();
                return forbidResult != null;
            }
            catch
            {
                testCache.Dispose();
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