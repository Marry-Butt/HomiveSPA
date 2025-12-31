using HomiveSPA.API.Data;
using HomiveSPA.API.Models;
using Microsoft.EntityFrameworkCore;

namespace HomiveSPA.API.SeedData
{
    public static class PropertySeedData
    {
        public static async Task SeedSampleProperties(HomiveSpaDbContext context)
        {
            // Check if we already have properties
            if (await context.Properties.AnyAsync())
            {
                return; // Database has been seeded
            }

            // Create a sample user first
            var sampleUser = new User
            {
                Email = "demo@homivespa.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Demo123!"),
                FirstName = "Demo",
                LastName = "User",
                PhoneNumber = "555-0123",
                CreatedDate = DateTime.UtcNow
            };

            context.Users.Add(sampleUser);
            await context.SaveChangesAsync();

            // Create sample properties
            var properties = new List<Property>
            {
                new Property
                {
                    Title = "Modern Downtown Apartment",
                    Description = "Beautiful 2-bedroom apartment in the heart of downtown with stunning city views. Features modern amenities, hardwood floors, and a spacious balcony.",
                    Price = 350000,
                    Location = "123 Main Street",
                    City = "New York",
                    ZipCode = "10001",
                    Type = PropertyType.Apartment,
                    Bedrooms = 2,
                    Bathrooms = 2,
                    AreaSquareFeet = 1200,
                    Latitude = 40.7589,
                    Longitude = -73.9851,
                    UserId = sampleUser.Id,
                    CreatedDate = DateTime.UtcNow,
                    UpdatedDate = DateTime.UtcNow
                },
                new Property
                {
                    Title = "Spacious Family House",
                    Description = "Perfect family home with 4 bedrooms, large backyard, and modern kitchen. Located in a quiet neighborhood with excellent schools nearby.",
                    Price = 650000,
                    Location = "456 Oak Avenue",
                    City = "Los Angeles",
                    ZipCode = "90210",
                    Type = PropertyType.House,
                    Bedrooms = 4,
                    Bathrooms = 3,
                    AreaSquareFeet = 2500,
                    Latitude = 34.0522,
                    Longitude = -118.2437,
                    UserId = sampleUser.Id,
                    CreatedDate = DateTime.UtcNow,
                    UpdatedDate = DateTime.UtcNow
                },
                new Property
                {
                    Title = "Luxury Condo with Ocean View",
                    Description = "Stunning oceanfront condominium with panoramic views, premium finishes, and resort-style amenities including pool and fitness center.",
                    Price = 850000,
                    Location = "789 Beach Boulevard",
                    City = "Miami",
                    ZipCode = "33139",
                    Type = PropertyType.Apartment,
                    Bedrooms = 3,
                    Bathrooms = 2,
                    AreaSquareFeet = 1800,
                    Latitude = 25.7617,
                    Longitude = -80.1918,
                    UserId = sampleUser.Id,
                    CreatedDate = DateTime.UtcNow,
                    UpdatedDate = DateTime.UtcNow
                },
                new Property
                {
                    Title = "Cozy Starter Home",
                    Description = "Charming 2-bedroom house perfect for first-time buyers. Recently renovated with new appliances and fresh paint throughout.",
                    Price = 275000,
                    Location = "321 Pine Street",
                    City = "Austin",
                    ZipCode = "78701",
                    Type = PropertyType.House,
                    Bedrooms = 2,
                    Bathrooms = 1,
                    AreaSquareFeet = 950,
                    Latitude = 30.2672,
                    Longitude = -97.7431,
                    UserId = sampleUser.Id,
                    CreatedDate = DateTime.UtcNow,
                    UpdatedDate = DateTime.UtcNow
                },
                new Property
                {
                    Title = "Prime Development Plot",
                    Description = "Excellent opportunity for development. Large plot in growing area with approved building permits. Perfect for residential or commercial development.",
                    Price = 450000,
                    Location = "555 Development Drive",
                    City = "Phoenix",
                    ZipCode = "85001",
                    Type = PropertyType.Plot,
                    Bedrooms = 0,
                    Bathrooms = 0,
                    AreaSquareFeet = 8000,
                    Latitude = 33.4484,
                    Longitude = -112.0740,
                    UserId = sampleUser.Id,
                    CreatedDate = DateTime.UtcNow,
                    UpdatedDate = DateTime.UtcNow
                }
            };

            context.Properties.AddRange(properties);
            await context.SaveChangesAsync();

            Console.WriteLine("Sample properties have been seeded to the database.");
        }
    }
}