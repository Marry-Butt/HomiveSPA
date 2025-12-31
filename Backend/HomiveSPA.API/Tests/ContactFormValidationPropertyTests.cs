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
    /// **Feature: real-estate-listing-website, Property 12: Invalid contact forms show validation**
    /// **Validates: Requirements 3.3**
    /// </summary>
    public class ContactFormValidationPropertyTests : IDisposable
    {
        private readonly HomiveSpaDbContext _context;
        private readonly ContactService _contactService;
        private readonly ContactController _controller;
        private readonly TestEmailService _emailService;

        public ContactFormValidationPropertyTests()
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
        public FsCheck.Property InvalidContactFormsShowValidation()
        {
            return Prop.ForAll(
                GenerateInvalidContactForm(),
                (contactForm) =>
                {
                    // Clear previous state
                    _controller.ModelState.Clear();
                    _context.ContactInquiries.RemoveRange(_context.ContactInquiries);
                    _context.SaveChanges();
                    _emailService.Reset();

                    // Simulate model validation by adding validation errors for invalid forms
                    if (HasValidationIssues(contactForm))
                    {
                        AddValidationErrors(contactForm);
                    }

                    // Act
                    var actionResult = _controller.SubmitContactForm(contactForm).Result;

                    // Assert - Invalid forms should return BadRequest
                    var hasValidationIssues = HasValidationIssues(contactForm);
                    if (hasValidationIssues)
                    {
                        return actionResult.Result is BadRequestObjectResult;
                    }
                    
                    // If form is actually valid, it should succeed
                    return actionResult.Result is OkObjectResult;
                });
        }

        private static Arbitrary<ContactFormDto> GenerateInvalidContactForm()
        {
            return Arb.From(Gen.OneOf(
                // Empty name
                Gen.Constant(new ContactFormDto { Name = "", Email = "test@test.com", Message = "Valid message" }),
                // Empty email  
                Gen.Constant(new ContactFormDto { Name = "John Doe", Email = "", Message = "Valid message" }),
                // Invalid email format
                Gen.Constant(new ContactFormDto { Name = "John Doe", Email = "invalid-email", Message = "Valid message" }),
                // Empty message
                Gen.Constant(new ContactFormDto { Name = "John Doe", Email = "test@test.com", Message = "" }),
                // Name too long
                Gen.Constant(new ContactFormDto { Name = new string('A', 101), Email = "test@test.com", Message = "Valid message" }),
                // Email too long  
                Gen.Constant(new ContactFormDto { Name = "John Doe", Email = new string('a', 250) + "@test.com", Message = "Valid message" }),
                // Message too long
                Gen.Constant(new ContactFormDto { Name = "John Doe", Email = "test@test.com", Message = new string('M', 2001) }),
                // Random combinations of invalid fields
                from name in Gen.OneOf(Gen.Constant(""), Gen.Constant("Valid Name"))
                from email in Gen.OneOf(Gen.Constant(""), Gen.Constant("invalid-email"), Gen.Constant("valid@test.com"))
                from message in Gen.OneOf(Gen.Constant(""), Gen.Constant("Valid message"))
                where string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(email) || 
                      string.IsNullOrWhiteSpace(message) || !IsValidEmail(email)
                select new ContactFormDto { Name = name, Email = email, Message = message }
            ));
        }

        private void AddValidationErrors(ContactFormDto contactForm)
        {
            if (string.IsNullOrWhiteSpace(contactForm.Name))
                _controller.ModelState.AddModelError(nameof(contactForm.Name), "Name is required");
            
            if (string.IsNullOrWhiteSpace(contactForm.Email))
                _controller.ModelState.AddModelError(nameof(contactForm.Email), "Email is required");
            
            if (string.IsNullOrWhiteSpace(contactForm.Message))
                _controller.ModelState.AddModelError(nameof(contactForm.Message), "Message is required");
            
            if (!string.IsNullOrWhiteSpace(contactForm.Email) && !IsValidEmail(contactForm.Email))
                _controller.ModelState.AddModelError(nameof(contactForm.Email), "Invalid email format");
            
            if (contactForm.Name?.Length > 100)
                _controller.ModelState.AddModelError(nameof(contactForm.Name), "Name cannot exceed 100 characters");
            
            if (contactForm.Email?.Length > 255)
                _controller.ModelState.AddModelError(nameof(contactForm.Email), "Email cannot exceed 255 characters");
            
            if (contactForm.Message?.Length > 2000)
                _controller.ModelState.AddModelError(nameof(contactForm.Message), "Message cannot exceed 2000 characters");
            
            if (contactForm.Phone?.Length > 20)
                _controller.ModelState.AddModelError(nameof(contactForm.Phone), "Phone number cannot exceed 20 characters");
        }

        private static bool HasValidationIssues(ContactFormDto contactForm)
        {
            // Check for validation issues that would be caught by model validation
            return string.IsNullOrWhiteSpace(contactForm.Name) ||
                   string.IsNullOrWhiteSpace(contactForm.Email) ||
                   string.IsNullOrWhiteSpace(contactForm.Message) ||
                   !IsValidEmail(contactForm.Email) ||
                   contactForm.Name.Length > 100 ||
                   contactForm.Email.Length > 255 ||
                   contactForm.Message.Length > 2000 ||
                   (contactForm.Phone != null && contactForm.Phone.Length > 20);
        }

        private static bool IsValidEmail(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            try
            {
                var addr = new System.Net.Mail.MailAddress(email);
                return addr.Address == email;
            }
            catch
            {
                return false;
            }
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