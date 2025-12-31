using Microsoft.AspNetCore.Mvc;

namespace HomiveSPA.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new { message = "HomiveSPA API is running!", timestamp = DateTime.UtcNow });
        }
    }
}