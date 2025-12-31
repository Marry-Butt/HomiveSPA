using Xunit;
using FsCheck;
using FsCheck.Xunit;
using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Services;
using HomiveSPA.API.Repositories;
using HomiveSPA.API.Models;
using Microsoft.Extensions.Configuration;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 31: Authentication validates securely**
    /// **Validates: Requirements 9.4**
    /// </summary>
    public class AuthenticationValidationPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IAuthService _authService;
        private readonly IUserRepository _userRepository;

        public AuthenticationValidationPropertyTests()
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new HomiveSpaDbContext(options);
            _userRepository = new UserRepository(_context);

            var configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    {"JwtSettings:SecretKey", "YourSuperSecretKeyThatIsAtLeast32CharactersLong!"},
                    {"JwtSettings:Issuer", "HomiveSPA"},
                    {"JwtSettings:Audience", "HomiveSPA-Users"}
                })
                .Build();

            _authService = new AuthService(_userRepository, configuration);
        }

        [Property(MaxTest = 100)]
        public bool AuthenticationValidatesSecurely(NonEmptyString email, NonEmptyString password, NonEmptyString firstName, NonEmptyString lastName, NonEmptyString wrongPassword)
        {
            // Arrange: Create a user with a known password
            var validEmail = $"{email.Get}@test.com";
            var validPassword = password.Get;
            var invalidPassword = wrongPassword.Get;
            
            // Skip if passwords are the same
            if (validPassword == invalidPassword)
                return true;

            var user = new User
            {
                Email = validEmail,
                PasswordHash = _authService.HashPassword(validPassword),
                FirstName = firstName.Get,
                LastName = lastName.Get,
                CreatedDate = DateTime.UtcNow
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            try
            {
                // Act & Assert: Valid credentials should authenticate
                var validResult = _authService.ValidateUserAsync(validEmail, validPassword).Result;
                var validAuth = validResult != null;

                // Act & Assert: Invalid credentials should not authenticate
                var invalidResult = _authService.ValidateUserAsync(validEmail, invalidPassword).Result;
                var invalidAuth = invalidResult == null;

                // Act & Assert: Non-existent user should not authenticate
                var nonExistentResult = _authService.ValidateUserAsync("nonexistent@test.com", validPassword).Result;
                var nonExistentAuth = nonExistentResult == null;

                // Cleanup
                _context.Users.Remove(user);
                _context.SaveChanges();

                // Property: Authentication should validate securely
                // - Valid credentials authenticate successfully
                // - Invalid credentials fail authentication
                // - Non-existent users fail authentication
                return validAuth && invalidAuth && nonExistentAuth;
            }
            catch
            {
                // Cleanup on exception
                try
                {
                    _context.Users.Remove(user);
                    _context.SaveChanges();
                }
                catch { }
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool PasswordHashingIsSecure(NonEmptyString password)
        {
            // Arrange
            var plainPassword = password.Get;

            // Act
            var hash1 = _authService.HashPassword(plainPassword);
            var hash2 = _authService.HashPassword(plainPassword);

            // Assert: Hashes should be different (salt is random) but both should verify correctly
            var hash1Verifies = _authService.VerifyPassword(plainPassword, hash1);
            var hash2Verifies = _authService.VerifyPassword(plainPassword, hash2);
            var hashesAreDifferent = hash1 != hash2;
            var wrongPasswordFails = !_authService.VerifyPassword("wrongpassword", hash1);

            return hash1Verifies && hash2Verifies && hashesAreDifferent && wrongPasswordFails;
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}