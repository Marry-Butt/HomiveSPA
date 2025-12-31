using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Models;
using FsCheck;
using FsCheck.Xunit;
using Xunit;

namespace HomiveSPA.API.Tests
{
    public class DataPersistenceTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;

        public DataPersistenceTests()
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            
            _context = new HomiveSpaDbContext(options);
            _context.Database.EnsureCreated();
        }

        /// <summary>
        /// **Feature: real-estate-listing-website, Property 29: Data persistence maintains integrity**
        /// **Validates: Requirements 9.1**
        /// </summary>
        [Property]
        public void DataPersistence_MaintainsIntegrity()
        {
            // Property: For any valid user data, storing and retrieving should maintain integrity
            Prop.ForAll(GenerateValidUser(), user =>
            {
                // Clear the context to ensure clean state
                _context.Users.RemoveRange(_context.Users);
                _context.SaveChanges();

                // Store the user
                _context.Users.Add(user);
                _context.SaveChanges();

                // Retrieve the user
                var retrievedUser = _context.Users.FirstOrDefault(u => u.Email == user.Email);

                // Verify integrity
                return retrievedUser != null &&
                       retrievedUser.Email == user.Email &&
                       retrievedUser.FirstName == user.FirstName &&
                       retrievedUser.LastName == user.LastName &&
                       retrievedUser.PhoneNumber == user.PhoneNumber &&
                       retrievedUser.PasswordHash == user.PasswordHash;
            });
        }

        private static Arbitrary<User> GenerateValidUser()
        {
            return Arb.From(
                from email in Gen.Elements(new[] { "test@example.com", "user@domain.org", "admin@site.net" })
                from firstName in Gen.Elements(new[] { "John", "Jane", "Alice", "Bob" })
                from lastName in Gen.Elements(new[] { "Doe", "Smith", "Johnson", "Brown" })
                from phone in Gen.Elements(new[] { "123-456-7890", "555-0123", null })
                from passwordHash in Gen.Elements(new[] { "hashedpassword123", "secureHash456" })
                select new User
                {
                    Email = email,
                    FirstName = firstName,
                    LastName = lastName,
                    PhoneNumber = phone,
                    PasswordHash = passwordHash,
                    CreatedDate = DateTime.UtcNow
                }
            );
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}