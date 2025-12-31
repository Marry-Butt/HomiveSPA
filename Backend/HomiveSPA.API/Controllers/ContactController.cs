using Microsoft.AspNetCore.Mvc;
using HomiveSPA.API.Services;
using HomiveSPA.API.DTOs;
using System.ComponentModel.DataAnnotations;

namespace HomiveSPA.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ContactController : ControllerBase
    {
        private readonly IContactService _contactService;
        private readonly ILogger<ContactController> _logger;

        public ContactController(IContactService contactService, ILogger<ContactController> logger)
        {
            _contactService = contactService;
            _logger = logger;
        }

        [HttpPost("submit")]
        public async Task<ActionResult<ContactFormResponseDto>> SubmitContactForm([FromBody] ContactFormDto contactForm)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState
                        .Where(x => x.Value?.Errors.Count > 0)
                        .SelectMany(x => x.Value!.Errors)
                        .Select(x => x.ErrorMessage)
                        .ToList();

                    return BadRequest(new ContactFormResponseDto
                    {
                        Success = false,
                        Message = string.Join("; ", errors)
                    });
                }

                var result = await _contactService.SubmitContactFormAsync(contactForm);
                
                if (result.Success)
                {
                    return Ok(result);
                }
                else
                {
                    return StatusCode(500, result);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error submitting contact form");
                return StatusCode(500, new ContactFormResponseDto
                {
                    Success = false,
                    Message = "An unexpected error occurred. Please try again later."
                });
            }
        }

        [HttpGet("inquiries")]
        public async Task<ActionResult<IEnumerable<Models.ContactInquiry>>> GetContactInquiries()
        {
            try
            {
                var inquiries = await _contactService.GetContactInquiriesAsync();
                return Ok(inquiries);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving contact inquiries");
                return StatusCode(500, "An error occurred while retrieving contact inquiries.");
            }
        }

        [HttpGet("inquiries/{id}")]
        public async Task<ActionResult<Models.ContactInquiry>> GetContactInquiry(int id)
        {
            try
            {
                var inquiry = await _contactService.GetContactInquiryByIdAsync(id);
                
                if (inquiry == null)
                {
                    return NotFound();
                }

                return Ok(inquiry);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving contact inquiry {InquiryId}", id);
                return StatusCode(500, "An error occurred while retrieving the contact inquiry.");
            }
        }
    }
}