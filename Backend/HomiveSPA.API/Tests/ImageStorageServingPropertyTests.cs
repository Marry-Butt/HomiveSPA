using Xunit;
using FsCheck;
using FsCheck.Xunit;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Hosting;
using HomiveSPA.API.Services;
using HomiveSPA.API.Repositories;
using HomiveSPA.API.Models;
using PropertyModel = HomiveSPA.API.Models.Property;
using Moq;
using System.Text;

namespace HomiveSPA.API.Tests
{
    public class ImageStorageServingPropertyTests
    {
        private readonly Mock<IPropertyRepository> _mockPropertyRepository;
        private readonly Mock<IWebHostEnvironment> _mockEnvironment;
        private readonly Mock<ILogger<ImageService>> _mockLogger;
        private readonly ImageService _imageService;
        private readonly string _testUploadsPath;

        public ImageStorageServingPropertyTests()
        {
            _mockPropertyRepository = new Mock<IPropertyRepository>();
            _mockEnvironment = new Mock<IWebHostEnvironment>();
            _mockLogger = new Mock<ILogger<ImageService>>();
            
            _testUploadsPath = Path.Combine(Path.GetTempPath(), "test_uploads_serving");
            Directory.CreateDirectory(_testUploadsPath);
            
            _mockEnvironment.Setup(e => e.WebRootPath).Returns(_testUploadsPath);
            _mockEnvironment.Setup(e => e.ContentRootPath).Returns(_testUploadsPath);
            
            _imageService = new ImageService(_mockPropertyRepository.Object, _mockEnvironment.Object, _mockLogger.Object);
        }

        // Generator for property IDs
        public static Arbitrary<int> PropertyIds() =>
            Gen.Choose(1, 1000).ToArbitrary();

        // Generator for display orders
        public static Arbitrary<int> DisplayOrders() =>
            Gen.Choose(0, 100).ToArbitrary();

        // Generator for valid file names
        public static Arbitrary<string> ValidFileNames() =>
            Gen.Elements("image1.jpg", "photo.png", "picture.webp", "test.jpeg")
               .ToArbitrary();

        private static byte[] CreateValidImageBytes()
        {
            // Create a minimal valid PNG file (1x1 pixel transparent image)
            return Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAI9jU77zgAAAABJRU5ErkJggg==");
        }

        private IFormFile CreateMockFormFile(string fileName, byte[] content)
        {
            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.FileName).Returns(fileName);
            mockFile.Setup(f => f.Length).Returns(content.Length);
            // Create a new MemoryStream each time OpenReadStream is called to allow multiple reads
            mockFile.Setup(f => f.OpenReadStream()).Returns(() => new MemoryStream(content));
            return mockFile.Object;
        }

        private PropertyModel CreateTestProperty(int propertyId, int userId)
        {
            return new PropertyModel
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
                UserId = userId,
                Images = new List<PropertyImage>()
            };
        }

        private void SetupMockRepository(PropertyModel property)
        {
            // Use a list to track all properties (for GetAllAsync)
            var allProperties = new List<PropertyModel> { property };
            
            _mockPropertyRepository.Setup(r => r.GetByIdAsync(property.Id))
                                 .ReturnsAsync(() => property);
            
            // Setup GetAllAsync to return the current state of properties
            _mockPropertyRepository.Setup(r => r.GetAllAsync())
                                 .ReturnsAsync(() => allProperties);
            
            // Setup UpdateAsync to simulate Entity Framework ID assignment behavior
            var imageIdCounter = 1;
            _mockPropertyRepository.Setup(r => r.UpdateAsync(It.IsAny<PropertyModel>()))
                                 .ReturnsAsync((PropertyModel p) => 
                                 {
                                     // Assign IDs to any images that don't have them (simulating EF behavior)
                                     if (p.Images != null)
                                     {
                                         foreach (var image in p.Images.Where(img => img.Id == 0))
                                         {
                                             image.Id = imageIdCounter++;
                                         }
                                     }
                                     
                                     // Update the property in our list - this is crucial for GetAllAsync to return updated data
                                     var existingProperty = allProperties.FirstOrDefault(prop => prop.Id == p.Id);
                                     if (existingProperty != null)
                                     {
                                         // Replace the entire Images collection to ensure the updated objects are used
                                         existingProperty.Images = new List<PropertyImage>(p.Images ?? new List<PropertyImage>());
                                         existingProperty.UpdatedDate = p.UpdatedDate;
                                     }
                                     
                                     return p;
                                 });
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool UploadedImagesCanBeRetrieved(int propertyId, int displayOrder)
        {
            // Skip invalid inputs
            if (propertyId <= 0) return true;
            if (displayOrder < 0) displayOrder = 0;

            var property = CreateTestProperty(propertyId, 1);
            SetupMockRepository(property);

            var imageContent = CreateValidImageBytes();
            var file = CreateMockFormFile("test.png", imageContent);

            try
            {
                // Act - Upload image
                var uploadedImage = _imageService.UploadImageAsync(file, propertyId, displayOrder).Result;
                
                // Act - Retrieve image
                var retrievedImage = _imageService.GetImageAsync(uploadedImage.Id).Result;

                // Assert - Retrieved image should match uploaded image
                return retrievedImage != null &&
                       uploadedImage.Id == retrievedImage.Id &&
                       uploadedImage.PropertyId == retrievedImage.PropertyId &&
                       uploadedImage.DisplayOrder == retrievedImage.DisplayOrder &&
                       !string.IsNullOrEmpty(retrievedImage.FileName) &&
                       !string.IsNullOrEmpty(retrievedImage.FilePath);
            }
            catch (Exception ex) when (ex.Message.Contains("Property not found"))
            {
                // Expected for invalid property IDs
                return true;
            }
            catch
            {
                return false;
            }
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool StoredImagesHaveCorrectFilePaths(int propertyId, int displayOrder)
        {
            // Skip invalid inputs
            if (propertyId <= 0) return true;
            if (displayOrder < 0) displayOrder = 0;

            var property = CreateTestProperty(propertyId, 1);
            SetupMockRepository(property);

            var imageContent = CreateValidImageBytes();
            var file = CreateMockFormFile("test.png", imageContent);

            try
            {
                // Act
                var uploadedImage = _imageService.UploadImageAsync(file, propertyId, displayOrder).Result;

                // Assert - File path should be properly formatted
                var filePathValid = uploadedImage.FilePath != null && 
                                  uploadedImage.FilePath.StartsWith("/uploads/images/") &&
                                  uploadedImage.FilePath.EndsWith(".png");
                
                // File name should be a GUID with extension
                var fileNameValid = uploadedImage.FileName != null &&
                                  uploadedImage.FileName.EndsWith(".png");
                
                // Should be able to parse the GUID part
                var fileNameWithoutExtension = Path.GetFileNameWithoutExtension(uploadedImage.FileName);
                var guidValid = Guid.TryParse(fileNameWithoutExtension, out _);

                return filePathValid && fileNameValid && guidValid;
            }
            catch (Exception ex) when (ex.Message.Contains("Property not found"))
            {
                // Expected for invalid property IDs
                return true;
            }
            catch
            {
                return false;
            }
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool PropertyImagesAreOrderedByDisplayOrder(int propertyId)
        {
            // Skip invalid inputs
            if (propertyId <= 0) return true;

            var property = CreateTestProperty(propertyId, 1);
            SetupMockRepository(property);

            var imageContent = CreateValidImageBytes();
            var displayOrders = new[] { 3, 1, 2 }; // Intentionally out of order

            try
            {
                // Act - Upload multiple images with different display orders
                foreach (var order in displayOrders)
                {
                    var file = CreateMockFormFile($"test{order}.png", imageContent);
                    _imageService.UploadImageAsync(file, propertyId, order).Wait();
                }

                // Act - Retrieve property images
                var images = _imageService.GetPropertyImagesAsync(propertyId).Result;
                var imageList = images.ToList();

                // Assert - Images should be ordered by DisplayOrder
                if (imageList.Count >= 2)
                {
                    for (int i = 0; i < imageList.Count - 1; i++)
                    {
                        if (imageList[i].DisplayOrder > imageList[i + 1].DisplayOrder)
                        {
                            return false;
                        }
                    }
                }
                
                return true;
            }
            catch (Exception ex) when (ex.Message.Contains("Property not found"))
            {
                // Expected for invalid property IDs
                return true;
            }
            catch
            {
                return false;
            }
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool ImageBytesCanBeRetrievedAfterStorage(string fileName)
        {
            // Arrange
            if (string.IsNullOrWhiteSpace(fileName) || !fileName.EndsWith(".png"))
                fileName = "test.png";

            var imageContent = CreateValidImageBytes();
            
            // Create a test file directly in the uploads directory
            var testFilePath = Path.Combine(_testUploadsPath, "uploads", "images", fileName);
            Directory.CreateDirectory(Path.GetDirectoryName(testFilePath)!);
            
            try
            {
                File.WriteAllBytes(testFilePath, imageContent);

                // Act
                var retrievedBytes = _imageService.GetImageBytesAsync(fileName).Result;

                // Assert - Retrieved bytes should match original content
                var lengthMatches = retrievedBytes != null && imageContent.Length == retrievedBytes.Length;
                var contentMatches = lengthMatches && retrievedBytes != null && imageContent.SequenceEqual(retrievedBytes);

                return lengthMatches && contentMatches;
            }
            catch (FileNotFoundException)
            {
                // This is expected if the file doesn't exist
                return !File.Exists(testFilePath);
            }
            catch
            {
                return false;
            }
            finally
            {
                // Cleanup
                if (File.Exists(testFilePath))
                {
                    File.Delete(testFilePath);
                }
            }
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool NonExistentImagesThrowFileNotFoundException(string fileName)
        {
            // Arrange
            if (string.IsNullOrWhiteSpace(fileName))
                fileName = "nonexistent.png";

            // Ensure file doesn't exist
            var testFilePath = Path.Combine(_testUploadsPath, "uploads", "images", fileName);
            if (File.Exists(testFilePath))
            {
                File.Delete(testFilePath);
            }

            // Act & Assert
            try
            {
                _imageService.GetImageBytesAsync(fileName).Wait();
                return false; // Should have thrown exception
            }
            catch (AggregateException ex) when (ex.InnerException is FileNotFoundException)
            {
                return true; // Expected exception
            }
            catch
            {
                return false; // Unexpected exception
            }
        }

        /**
         * Feature: real-estate-listing-website, Property 30: Image storage and serving works correctly
         * Validates: Requirements 9.3
         */
        [Property(MaxTest = 100)]
        public bool ImageDeletionRemovesFileAndDatabaseRecord(int propertyId, int userId)
        {
            // Skip invalid inputs
            if (propertyId <= 0) return true;
            if (userId <= 0) return true;

            var property = CreateTestProperty(propertyId, userId);
            SetupMockRepository(property);

            var imageContent = CreateValidImageBytes();
            var file = CreateMockFormFile("test.png", imageContent);

            try
            {
                // Act - Upload image
                var uploadedImage = _imageService.UploadImageAsync(file, propertyId, 0).Result;
                var fileName = uploadedImage.FileName;
                var filePath = Path.Combine(_testUploadsPath, "uploads", "images", fileName);

                // Verify file exists
                var fileExistsAfterUpload = File.Exists(filePath);

                // Act - Delete image
                var deleteResult = _imageService.DeleteImageAsync(uploadedImage.Id, userId).Result;

                // Assert - Deletion should succeed and file should be removed
                var deletionSucceeded = deleteResult;
                var fileDeletedFromFilesystem = !File.Exists(filePath);

                // Verify image is removed from property
                var updatedProperty = property; // In real scenario, this would be fetched from DB
                var imageStillExists = updatedProperty.Images?.Any(img => img.Id == uploadedImage.Id) ?? false;
                var imageRemovedFromProperty = !imageStillExists;

                return fileExistsAfterUpload && deletionSucceeded && fileDeletedFromFilesystem && imageRemovedFromProperty;
            }
            catch (Exception ex) when (ex.Message.Contains("Property not found"))
            {
                // Expected for invalid property IDs
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}