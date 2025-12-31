using HomiveSPA.API.DTOs;
using HomiveSPA.API.Models;
using HomiveSPA.API.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace HomiveSPA.API.Services
{
    public class ContactService : IContactService
    {
        private readonly HomiveSpaDbContext _context;
        private readonly IEmailService _emailService;
        private readonly ILogger<ContactService> _logger;

        public ContactService(HomiveSpaDbContext context, IEmailService emailService, ILogger<ContactService> logger)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task<ContactFormResponseDto> SubmitContactFormAsync(ContactFormDto contactForm)
        {
            try
            {
                // Create contact inquiry record
                var inquiry = new ContactInquiry
                {
                    Name = contactForm.Name,
                    Email = contactForm.Email,
                    Phone = contactForm.Phone,
                    Message = contactForm.Message,
                    PropertyId = contactForm.PropertyId,
                    CreatedDate = DateTime.UtcNow
                };

                _context.ContactInquiries.Add(inquiry);
                await _context.SaveChangesAsync();

                // Send email notification
                bool emailSent = false;
                if (contactForm.PropertyId.HasValue)
                {
                    var property = await _context.Properties
                        .Include(p => p.Owner)
                        .FirstOrDefaultAsync(p => p.Id == contactForm.PropertyId.Value);
                    
                    if (property != null)
                    {
                        emailSent = await _emailService.SendPropertyInquiryAsync(inquiry, property);
                    }
                }
                else
                {
                    emailSent = await _emailService.SendGeneralInquiryAsync(inquiry);
                }

                if (!emailSent)
                {
                    _logger.LogWarning("Email notification failed for contact inquiry {InquiryId}", inquiry.Id);
                }

                return new ContactFormResponseDto
                {
                    Success = true,
                    Message = "Your inquiry has been submitted successfully. We will get back to you soon."
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to submit contact form");
                return new ContactFormResponseDto
                {
                    Success = false,
                    Message = "An error occurred while submitting your inquiry. Please try again later."
                };
            }
        }

        public async Task<ContactInquiry?> GetContactInquiryByIdAsync(int id)
        {
            return await _context.ContactInquiries
                .Include(ci => ci.Property)
                .FirstOrDefaultAsync(ci => ci.Id == id);
        }

        public async Task<IEnumerable<ContactInquiry>> GetContactInquiriesAsync()
        {
            return await _context.ContactInquiries
                .Include(ci => ci.Property)
                .OrderByDescending(ci => ci.CreatedDate)
                .ToListAsync();
        }
    }
}