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
    /// **Feature: real-estate-listing-website, Property 16: Valid registration creates accounts**
    /// **Validates: Requirements 5.2**
    /// </summary>
    public class UserRegistrationPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IAuthService _authService;
        private readonly IUserRepository _userRepository;

        public UserRegistrationPropertyTests()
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
        public bool ValidRegistrationCreatesAccounts(NonEmptyString emailPrefix, NonEmptyString password, NonEmptyString firstName, NonEmptyString lastName)
        {
            // Arrange: Generate valid registration data
            var email = $"{emailPrefix.Get.Replace("@", "").Replace(".", "")}@test.com";
            var validPassword = password.Get;
            var validFirstName = firstName.Get;
            var validLastName = lastName.Get;

            try
            {
                // Act: Register a new user
                var registeredUser = _authService.RegisterUserAsync(email, validPassword, validFirstName, validLastName).Result;

                // Assert: User should be created successfully
                var userExists = registeredUser != null;
                var emailMatches = registeredUser?.Email == email;
                var firstNameMatches = registeredUser?.FirstName == validFirstName;
                var lastNameMatches = registeredUser?.LastName == validLastName;
                var passwordIsHashed = registeredUser?.PasswordHash != validPassword;
                var passwordVerifies = registeredUser != null && _authService.VerifyPassword(validPassword, registeredUser.PasswordHash);

                // Verify user can be retrieved from database
                var retrievedUser = _userRepository.GetByEmailAsync(email).Result;
                var canBeRetrieved = retrievedUser != null;

                // Cleanup
                if (registeredUser != null)
                {
                    _context.Users.Remove(registeredUser);
                    _context.SaveChanges();
                }

                // Property: Valid registration should create accounts with correct data
                return userExists && emailMatches && firstNameMatches && lastNameMatches && 
                       passwordIsHashed && passwordVerifies && canBeRetrieved;
            }
            catch
            {
                // Cleanup on exception
                try
                {
                    var existingUser = _userRepository.GetByEmailAsync(email).Result;
                    if (existingUser != null)
                    {
                        _context.Users.Remove(existingUser);
                        _context.SaveChanges();
                    }
                }
                catch { }
                return false;
            }
        }

        [Property(MaxTest = 100)]
        public bool DuplicateEmailRegistrationFails(NonEmptyString emailPrefix, NonEmptyString password1, NonEmptyString password2, NonEmptyString firstName1, NonEmptyString firstName2, NonEmptyString lastName1, NonEmptyString lastName2)
        {
            // Arrange: Generate registration data with same email
            var email = $"{emailPrefix.Get.Replace("@", "").Replace(".", "")}@test.com";

            try
            {
                // Act: Register first user
                var firstUser = _authService.RegisterUserAsync(email, password1.Get, firstName1.Get, lastName1.Get).Result;

                // Act: Try to register second user with same email
                bool secondRegistrationFailed = false;
                try
                {
                    var secondUser = _authService.RegisterUserAsync(email, password2.Get, firstName2.Get, lastName2.Get).Result;
                }
                catch (AggregateException ex) when (ex.InnerException is InvalidOperationException)
                {
                    secondRegistrationFailed = true;
                }
                catch (InvalidOperationException)
                {
                    secondRegistrationFailed = true;
                }

                // Cleanup
                if (firstUser != null)
                {
                    _context.Users.Remove(firstUser);
                    _context.SaveChanges();
                }

                // Property: Duplicate email registration should fail
                return secondRegistrationFailed;
            }
            catch
            {
                // Cleanup on exception
                try
                {
                    var existingUser = _userRepository.GetByEmailAsync(email).Result;
                    if (existingUser != null)
                    {
                        _context.Users.Remove(existingUser);
                        _context.SaveChanges();
                    }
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