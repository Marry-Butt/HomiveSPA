using HomiveSPA.API.Models;

namespace HomiveSPA.API.Services
{
    public interface IEmailService
    {
        Task<bool> SendPropertyInquiryAsync(ContactInquiry inquiry, Property property);
        Task<bool> SendGeneralInquiryAsync(ContactInquiry inquiry);
    }
}