using Xunit;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Hosting;
using HomiveSPA.API.Services;
using HomiveSPA.API.Repositories;
using HomiveSPA.API.Models;
using PropertyModel = HomiveSPA.API.Models.Property;
using Moq;

namespace HomiveSPA.API.Tests
{
    public class ImageServiceDebugTests
    {
        private readonly Mock<IPropertyRepository> _mockPropertyRepository;
        private readonly Mock<IWebHostEnvironment> _mockEnvironment;
        private readonly Mock<ILogger<ImageService>> _mockLogger;
        private readonly ImageService _imageService;
        private readonly string _testUploadsPath;

        public ImageServiceDebugTests()
        {
            _mockPropertyRepository = new Mock<IPropertyRepository>();
            _mockEnvironment = new Mock<IWebHostEnvironment>();
            _mockLogger = new Mock<ILogger<ImageService>>();
            
            _testUploadsPath = Path.Combine(Path.GetTempPath(), "test_uploads_debug");
            Directory.CreateDirectory(_testUploadsPath);
            
            _mockEnvironment.Setup(e => e.WebRootPath).Returns(_testUploadsPath);
            _mockEnvironment.Setup(e => e.ContentRootPath).Returns(_testUploadsPath);
            
            _imageService = new ImageService(_mockPropertyRepository.Object, _mockEnvironment.Object, _mockLogger.Object);
        }

        private static byte[] CreateValidJpegBytes()
        {
            return new byte[]
            {
                0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
                0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
                0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
                0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
                0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
                0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
                0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
                0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xD9
            };
        }

        private IFormFile CreateMockFormFile(string fileName, byte[] content)
        {
            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.FileName).Returns(fileName);
            mockFile.Setup(f => f.Length).Returns(content.Length);
            mockFile.Setup(f => f.OpenReadStream()).Returns(() => new MemoryStream(content));
            return mockFile.Object;
        }

        [Fact]
        public async Task DebugImageUploadAndRetrieval()
        {
            // Arrange
            var propertyId = 1;
            var property = new PropertyModel
            {
                Id = propertyId,
                Title = "Test Property",
                Description = "Test Description",
                Price = 100000,
                Location = "Test Location",
                City = "Test City",
                Type = PropertyType.House,
                Bedrooms = 3,
                Bathrooms = 2,
                AreaSquareFeet = 1500,
                UserId = 1,
                Images = new List<PropertyImage>()
            };

            var imageIdCounter = 1;
            _mockPropertyRepository.Setup(r => r.GetByIdAsync(propertyId))
                                 .ReturnsAsync(property);
            _mockPropertyRepository.Setup(r => r.GetAllAsync())
                                 .ReturnsAsync(new List<PropertyModel> { property });
            _mockPropertyRepository.Setup(r => r.UpdateAsync(It.IsAny<PropertyModel>()))
                                 .ReturnsAsync((PropertyModel p) => 
                                 {
                                     // Assign IDs to any images that don't have them
                                     if (p.Images != null)
                                     {
                                         foreach (var image in p.Images.Where(img => img.Id == 0))
                                         {
                                             image.Id = imageIdCounter++;
                                         }
                                     }
                                     return p;
                                 });

            var imageContent = CreateValidJpegBytes();
            var file = CreateMockFormFile("test.jpg", imageContent);

            // Act - Upload image
            var uploadedImage = await _imageService.UploadImageAsync(file, propertyId, 0);
            
            // Debug: Check what we got back
            Assert.NotNull(uploadedImage);
            Assert.True(uploadedImage.Id > 0, $"Expected ID > 0, got {uploadedImage.Id}");
            Assert.Equal(propertyId, uploadedImage.PropertyId);
            
            // Act - Try to retrieve the image
            var retrievedImage = await _imageService.GetImageAsync(uploadedImage.Id);
            
            // Debug: Check retrieval
            Assert.NotNull(retrievedImage);
            Assert.Equal(uploadedImage.Id, retrievedImage.Id);
        }
    }
}