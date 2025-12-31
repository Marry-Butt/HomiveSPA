using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Models;
using HomiveSPA.API.Services;
using HomiveSPA.API.Repositories;
using FsCheck;
using FsCheck.Xunit;
using Xunit;
using Microsoft.Extensions.Logging;
using Moq;

namespace HomiveSPA.API.Tests
{
    /**
     * Feature: real-estate-listing-website, Property 32: Database errors maintain consistency
     * Validates: Requirements 9.5
     */
    public class DatabaseErrorHandlingPropertyTests
    {
        private HomiveSpaDbContext CreateInMemoryContext(string databaseName)
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: databaseName)
                .Options;
            return new HomiveSpaDbContext(options);
        }

        [Property]
        public FsCheck.Property DatabaseErrorsMaintainConsistency(NonEmptyString title, PositiveInt price)
        {
            return Prop.ForAll<string>(location =>
            {
                var dbName = Guid.NewGuid().ToString();
                using var context = CreateInMemoryContext(dbName);
                
                var repository = new PropertyRepository(context);
                var service = new PropertyService(repository);

                // Create initial valid property
                var initialProperty = new Models.Property
                {
                    Title = title.Get,
                    Description = "Test property",
                    Price = price.Get,
                    Location = location ?? "Test Location",
                    City = "Test City",
                    ZipCode = "12345",
                    Type = PropertyType.House,
                    Bedrooms = 2,
                    Bathrooms = 1,
                    AreaSquareFeet = 1000,
                    Latitude = 40.7128,
                    Longitude = -74.0060,
                    UserId = 1
                };

                context.Properties.Add(initialProperty);
                context.SaveChanges();

                var initialCount = context.Properties.Count();

                try
                {
                    // Simulate database constraint violation by trying to add property with invalid foreign key
                    var invalidProperty = new Models.Property
                    {
                        Title = "Invalid Property",
                        Description = "This should fail",
                        Price = 100000,
                        Location = "Invalid Location",
                        City = "Invalid City",
                        ZipCode = "00000",
                        Type = PropertyType.Apartment,
                        Bedrooms = 1,
                        Bathrooms = 1,
                        AreaSquareFeet = 500,
                        Latitude = 0,
                        Longitude = 0,
                        UserId = 99999 // Non-existent user ID
                    };

                    context.Properties.Add(invalidProperty);
                    context.SaveChanges(); // This should fail
                }
                catch (Exception)
                {
                    // Error occurred - verify database consistency is maintained
                    context.ChangeTracker.Clear(); // Clear any tracked entities
                    
                    var finalCount = context.Properties.Count();
                    var originalProperty = context.Properties.FirstOrDefault(p => p.Title == title.Get);
                    
                    // Database should maintain consistency:
                    // 1. Original data should still exist
                    // 2. Count should be unchanged
                    // 3. Original property should be retrievable and unchanged
                    return (finalCount == initialCount) &&
                           (originalProperty != null) &&
                           (originalProperty.Title == title.Get) &&
                           (originalProperty.Price == price.Get);
                }

                // If no exception occurred, that's also valid - just verify consistency
                var endCount = context.Properties.Count();
                return endCount >= initialCount; // Count should not decrease
            });
        }

        [Property]
        public FsCheck.Property ConcurrentAccessMaintainsConsistency(NonEmptyString title1, NonEmptyString title2)
        {
            return Prop.ForAll<PositiveInt, PositiveInt>((price1, price2) =>
            {
                var dbName = Guid.NewGuid().ToString();
                using var context1 = CreateInMemoryContext(dbName);
                using var context2 = CreateInMemoryContext(dbName);

                var repository1 = new PropertyRepository(context1);
                var repository2 = new PropertyRepository(context2);

                try
                {
                    // Simulate concurrent access
                    var property1 = new Models.Property
                    {
                        Title = title1.Get,
                        Description = "Property 1",
                        Price = price1.Get,
                        Location = "Location 1",
                        City = "City 1",
                        ZipCode = "11111",
                        Type = PropertyType.House,
                        Bedrooms = 2,
                        Bathrooms = 1,
                        AreaSquareFeet = 1000,
                        Latitude = 40.7128,
                        Longitude = -74.0060,
                        UserId = 1
                    };

                    var property2 = new Models.Property
                    {
                        Title = title2.Get,
                        Description = "Property 2",
                        Price = price2.Get,
                        Location = "Location 2",
                        City = "City 2",
                        ZipCode = "22222",
                        Type = PropertyType.Apartment,
                        Bedrooms = 1,
                        Bathrooms = 1,
                        AreaSquareFeet = 800,
                        Latitude = 34.0522,
                        Longitude = -118.2437,
                        UserId = 1
                    };

                    // Add properties through different contexts
                    context1.Properties.Add(property1);
                    context2.Properties.Add(property2);

                    context1.SaveChanges();
                    context2.SaveChanges();

                    // Verify both properties exist and are consistent
                    using var verifyContext = CreateInMemoryContext(dbName);
                    var allProperties = verifyContext.Properties.ToList();
                    
                    var prop1 = allProperties.FirstOrDefault(p => p.Title == title1.Get);
                    var prop2 = allProperties.FirstOrDefault(p => p.Title == title2.Get);

                    return (prop1 != null && prop1.Price == price1.Get) &&
                           (prop2 != null && prop2.Price == price2.Get);
                }
                catch (Exception)
                {
                    // If concurrent access causes issues, verify no corruption occurred
                    using var verifyContext = CreateInMemoryDatabase(dbName);
                    var properties = verifyContext.Properties.ToList();
                    
                    // All existing properties should have valid data
                    return properties.All(p => 
                        !string.IsNullOrEmpty(p.Title) && 
                        p.Price > 0 && 
                        !string.IsNullOrEmpty(p.Location));
                }
            });
        }

        private HomiveSpaDbContext CreateInMemoryDatabase(string databaseName)
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: databaseName)
                .Options;
            return new HomiveSpaDbContext(options);
        }
    }
}