using HomiveSPA.API.DTOs;
using HomiveSPA.API.Models;

namespace HomiveSPA.API.Services
{
    public interface IContactService
    {
        Task<ContactFormResponseDto> SubmitContactFormAsync(ContactFormDto contactForm);
        Task<ContactInquiry?> GetContactInquiryByIdAsync(int id);
        Task<IEnumerable<ContactInquiry>> GetContactInquiriesAsync();
    }
}