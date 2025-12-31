using HomiveSPA.API.Models;
using Microsoft.Extensions.Logging;

namespace HomiveSPA.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly ILogger<EmailService> _logger;

        public EmailService(ILogger<EmailService> logger)
        {
            _logger = logger;
        }

        public async Task<bool> SendPropertyInquiryAsync(ContactInquiry inquiry, Property property)
        {
            try
            {
                // In a real implementation, this would use an email service like SendGrid, SMTP, etc.
                // For now, we'll simulate email sending and log the details
                
                var emailContent = GeneratePropertyInquiryEmail(inquiry, property);
                
                _logger.LogInformation("Sending property inquiry email to {OwnerEmail} for property {PropertyTitle}", 
                    property.Owner?.Email, property.Title);
                _logger.LogInformation("Email content: {EmailContent}", emailContent);
                
                // Simulate async email sending
                await Task.Delay(100);
                
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send property inquiry email for property {PropertyId}", inquiry.PropertyId);
                return false;
            }
        }

        public async Task<bool> SendGeneralInquiryAsync(ContactInquiry inquiry)
        {
            try
            {
                // In a real implementation, this would send to a general contact email
                var emailContent = GenerateGeneralInquiryEmail(inquiry);
                
                _logger.LogInformation("Sending general inquiry email from {InquirerEmail}", inquiry.Email);
                _logger.LogInformation("Email content: {EmailContent}", emailContent);
                
                // Simulate async email sending
                await Task.Delay(100);
                
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send general inquiry email from {Email}", inquiry.Email);
                return false;
            }
        }

        private string GeneratePropertyInquiryEmail(ContactInquiry inquiry, Property property)
        {
            return $@"
Subject: Property Inquiry - {property.Title}

Dear Property Owner,

You have received a new inquiry about your property listing:

Property: {property.Title}
Location: {property.Location}, {property.City}
Price: ${property.Price:N2}

Inquiry Details:
From: {inquiry.Name}
Email: {inquiry.Email}
Phone: {inquiry.Phone ?? "Not provided"}

Message:
{inquiry.Message}

Please respond to the inquirer directly at {inquiry.Email}.

Best regards,
HomiveSPA Team
";
        }

        private string GenerateGeneralInquiryEmail(ContactInquiry inquiry)
        {
            return $@"
Subject: General Inquiry from {inquiry.Name}

New general inquiry received:

From: {inquiry.Name}
Email: {inquiry.Email}
Phone: {inquiry.Phone ?? "Not provided"}

Message:
{inquiry.Message}

Please respond to the inquirer at {inquiry.Email}.

Best regards,
HomiveSPA System
";
        }
    }
}