using FsCheck;
using FsCheck.Xunit;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using HomiveSPA.API.Data;
using HomiveSPA.API.Services;
using HomiveSPA.API.DTOs;
using HomiveSPA.API.Models;
using HomiveSPA.API.Controllers;
using Microsoft.AspNetCore.Mvc;
using Xunit;

namespace HomiveSPA.API.Tests
{
    /// <summary>
    /// **Feature: real-estate-listing-website, Property 13: Successful submissions show confirmation**
    /// **Validates: Requirements 3.4**
    /// </summary>
    public class ContactFormSubmissionConfirmationPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly ContactService _contactService;
        private readonly ContactController _controller;
        private readonly TestEmailService _emailService;

        public ContactFormSubmissionConfirmationPropertyTests()
        {
            var options = new DbContextOptionsBuilder<HomiveSpaDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new HomiveSpaDbContext(options);
            _emailService = new TestEmailService();
            var serviceLogger = new LoggerFactory().CreateLogger<ContactService>();
            var controllerLogger = new LoggerFactory().CreateLogger<ContactController>();
            _contactService = new ContactService(_context, _emailService, serviceLogger);
            _controller = new ContactController(_contactService, controllerLogger);
        }

        [Property]
        public FsCheck.Property SuccessfulSubmissionsShowConfirmation()
        {
            return Prop.ForAll(
                GenerateValidContactForm(),
                (contactForm) =>
                {
                    // Arrange - Create a property if PropertyId is specified
                    if (contactForm.PropertyId.HasValue)
                    {
                        var user = new User
                        {
                            Email = "owner@test.com",
                            PasswordHash = "hash",
                            FirstName = "Owner",
                            LastName = "Test",
                            CreatedDate = DateTime.UtcNow
                        };
                        _context.Users.Add(user);
                        _context.SaveChanges();

                        var property = new Models.Property
                        {
                            Id = contactForm.PropertyId.Value,
                            Title = "Test Property",
                            Description = "Test Description",
                            Price = 100000,
                            Location = "Test Location",
                            City = "Test City",
                            ZipCode = "12345",
                            Type = PropertyType.House,
                            Bedrooms = 3,
                            Bathrooms = 2,
                            AreaSquareFeet = 1500,
                            Latitude = 40.7128,
                            Longitude = -74.0060,
                            CreatedDate = DateTime.UtcNow,
                            UpdatedDate = DateTime.UtcNow,
                            UserId = user.Id,
                            Owner = user
                        };
                        _context.Properties.Add(property);
                        _context.SaveChanges();
                    }

                    // Act
                    var actionResult = _controller.SubmitContactForm(contactForm).Result;

                    // Assert - Successful submissions should return Ok with confirmation message
                    var isOkResult = actionResult.Result is OkObjectResult;
                    var hasConfirmationMessage = false;

                    if (actionResult.Result is OkObjectResult okResult && 
                        okResult.Value is ContactFormResponseDto response)
                    {
                        hasConfirmationMessage = response.Success && 
                                               !string.IsNullOrWhiteSpace(response.Message) &&
                                               response.Message.Contains("successfully");
                    }

                    // Clean up for next iteration
                    _context.ContactInquiries.RemoveRange(_context.ContactInquiries);
                    _context.Properties.RemoveRange(_context.Properties);
                    _context.Users.RemoveRange(_context.Users);
                    _context.SaveChanges();
                    _emailService.Reset();

                    return isOkResult && hasConfirmationMessage;
                });
        }

        private static Arbitrary<ContactFormDto> GenerateValidContactForm()
        {
            return Arb.From(
                from name in Gen.Elements(new[] { "John Doe", "Jane Smith", "Bob Johnson", "Alice Brown" })
                from email in Gen.Elements(new[] { "john@test.com", "jane@test.com", "bob@test.com", "alice@test.com" })
                from phone in Gen.Elements(new[] { "123-456-7890", "555-0123", null })
                from message in Gen.Elements(new[] { 
                    "I'm interested in this property", 
                    "Can you provide more details?", 
                    "Is this property still available?",
                    "I would like to schedule a viewing"
                })
                from propertyId in Gen.Elements(new int?[] { 1, 2, 3, null })
                select new ContactFormDto
                {
                    Name = name,
                    Email = email,
                    Phone = phone,
                    Message = message,
                    PropertyId = propertyId
                });
        }

        public void Dispose()
        {
            _context.Dispose();
        }

        private class TestEmailService : IEmailService
        {
            public int EmailsSent { get; private set; }

            public Task<bool> SendPropertyInquiryAsync(ContactInquiry inquiry, Models.Property property)
            {
                EmailsSent++;
                return Task.FromResult(true);
            }

            public Task<bool> SendGeneralInquiryAsync(ContactInquiry inquiry)
            {
                EmailsSent++;
                return Task.FromResult(true);
            }

            public void Reset()
            {
                EmailsSent = 0;
            }
        }
    }
}