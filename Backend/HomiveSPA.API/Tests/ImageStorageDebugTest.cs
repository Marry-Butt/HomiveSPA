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
    public class ImageStorageDebugTest
    {
        [Fact]
        public async Task DebugImageUploadAndRetrieval()
        {
            // Arrange
            var mockPropertyRepository = new Mock<IPropertyRepository>();
            var mockEnvironment = new Mock<IWebHostEnvironment>();
            var mockLogger = new Mock<ILogger<ImageService>>();
            
            var testUploadsPath = Path.Combine(Path.GetTempPath(), "test_uploads_debug");
            Directory.CreateDirectory(testUploadsPath);
            
            mockEnvironment.Setup(e => e.WebRootPath).Returns(testUploadsPath);
            mockEnvironment.Setup(e => e.ContentRootPath).Returns(testUploadsPath);
            
            var imageService = new ImageService(mockPropertyRepository.Object, mockEnvironment.Object, mockLogger.Object);

            var property = new PropertyModel
            {
                Id = 1,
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

            var allProperties = new List<PropertyModel> { property };
            
            mockPropertyRepository.Setup(r => r.GetByIdAsync(1))
                                 .ReturnsAsync(() => property);
            
            mockPropertyRepository.Setup(r => r.GetAllAsync())
                                 .ReturnsAsync(() => allProperties);
            
            var imageIdCounter = 1;
            mockPropertyRepository.Setup(r => r.UpdateAsync(It.IsAny<PropertyModel>()))
                                 .ReturnsAsync((PropertyModel p) => 
                                 {
                                     if (p.Images != null)
                                     {
                                         foreach (var image in p.Images.Where(img => img.Id == 0))
                                         {
                                             image.Id = imageIdCounter++;
                                         }
                                     }
                                     return p;
                                 });

            // Create mock file
            var imageContent = Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAI9jU77zgAAAABJRU5ErkJggg==");
            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.FileName).Returns("test.png");
            mockFile.Setup(f => f.Length).Returns(imageContent.Length);
            mockFile.Setup(f => f.OpenReadStream()).Returns(() => new MemoryStream(imageContent));

            // Act - Upload image
            var uploadedImage = await imageService.UploadImageAsync(mockFile.Object, 1, 0);
            
            // Debug output
            Console.WriteLine($"Uploaded image ID: {uploadedImage.Id}");
            Console.WriteLine($"Property images count: {property.Images?.Count ?? 0}");
            if (property.Images?.Any() == true)
            {
                Console.WriteLine($"First image ID: {property.Images.First().Id}");
            }
            
            // Act - Retrieve image
            var retrievedImage = await imageService.GetImageAsync(uploadedImage.Id);
            
            // Debug output
            Console.WriteLine($"Retrieved image: {retrievedImage?.Id ?? 0}");
            
            // Assert
            Assert.NotNull(retrievedImage);
            Assert.Equal(uploadedImage.Id, retrievedImage.Id);
        }
    }
}