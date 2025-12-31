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
    /// **Feature: real-estate-listing-website, Property 17: Correct credentials authenticate users**
    /// **Validates: Requirements 5.3**
    /// </summary>
    public class UserAuthenticationPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IAuthService _authService;
        private readonly IUserRepository _userRepository;

        public UserAuthenticationPropertyTests()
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
        public bool CorrectCredentialsAuthenticateUsers(NonEmptyString email, NonEmptyString password, NonEmptyString firstName, NonEmptyString lastName)
        {
            // Arrange: Create a registered user
            var userEmail = $"{email.Get}@test.com";
            var userPassword = password.Get;
            
            var user = new User
            {
                Email = userEmail,
                PasswordHash = _authService.HashPassword(userPassword),
                FirstName = firstName.Get,
                LastName = lastName.Get,
                CreatedDate = DateTime.UtcNow
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            try
            {
                // Act: Attempt to authenticate with correct credentials
                var authenticatedUser = _authService.ValidateUserAsync(userEmail, userPassword).Result;
                
                // Generate JWT token to verify access to personalized features
                string? jwtToken = null;
                if (authenticatedUser != null)
                {
                    jwtToken = _authService.GenerateJwtTokenAsync(authenticatedUser).Result;
                }

                // Cleanup
                _context.Users.Remove(user);
                _context.SaveChanges();

                // Property: Registered users with correct credentials should authenticate successfully
                // and receive access to personalized features (represented by JWT token generation)
                return authenticatedUser != null && 
                       authenticatedUser.Email == userEmail &&
                       authenticatedUser.FirstName == firstName.Get &&
                       authenticatedUser.LastName == lastName.Get &&
                       !string.IsNullOrEmpty(jwtToken);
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
        public bool AuthenticationProvidesPersonalizedAccess(NonEmptyString email, NonEmptyString password, NonEmptyString firstName, NonEmptyString lastName)
        {
            // Arrange: Create a registered user
            var userEmail = $"{email.Get}@test.com";
            var userPassword = password.Get;
            
            var user = new User
            {
                Email = userEmail,
                PasswordHash = _authService.HashPassword(userPassword),
                FirstName = firstName.Get,
                LastName = lastName.Get,
                CreatedDate = DateTime.UtcNow
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            try
            {
                // Act: Authenticate and generate token
                var authenticatedUser = _authService.ValidateUserAsync(userEmail, userPassword).Result;
                
                if (authenticatedUser == null)
                {
                    // Cleanup and fail
                    _context.Users.Remove(user);
                    _context.SaveChanges();
                    return false;
                }

                var jwtToken = _authService.GenerateJwtTokenAsync(authenticatedUser).Result;

                // Verify that the JWT token contains personalized information
                var tokenHandler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler();
                var jsonToken = tokenHandler.ReadJwtToken(jwtToken);
                
                var userIdClaim = jsonToken.Claims.FirstOrDefault(x => x.Type == System.Security.Claims.ClaimTypes.NameIdentifier);
                var emailClaim = jsonToken.Claims.FirstOrDefault(x => x.Type == System.Security.Claims.ClaimTypes.Email);
                var firstNameClaim = jsonToken.Claims.FirstOrDefault(x => x.Type == "firstName");
                var lastNameClaim = jsonToken.Claims.FirstOrDefault(x => x.Type == "lastName");

                // Cleanup
                _context.Users.Remove(user);
                _context.SaveChanges();

                // Property: Authentication should provide access to personalized features
                // by including user-specific information in the JWT token
                return userIdClaim?.Value == authenticatedUser.Id.ToString() &&
                       emailClaim?.Value == userEmail &&
                       firstNameClaim?.Value == firstName.Get &&
                       lastNameClaim?.Value == lastName.Get;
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

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}