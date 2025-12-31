using Microsoft.AspNetCore.Mvc;
using HomiveSPA.API.Controllers;
using FsCheck;
using FsCheck.Xunit;
using Xunit;

namespace HomiveSPA.API.Tests
{
    public class TestControllerTests
    {
        [Fact]
        public void Get_ReturnsOkResult()
        {
            // Arrange
            var controller = new TestController();

            // Act
            var result = controller.Get();

            // Assert
            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public void Get_ReturnsMessageAndTimestamp()
        {
            // Arrange
            var controller = new TestController();

            // Act
            var result = controller.Get() as OkObjectResult;
            var value = result?.Value;

            // Assert
            Assert.NotNull(value);
            
            // Use reflection to check the anonymous object properties
            var messageProperty = value.GetType().GetProperty("message");
            var timestampProperty = value.GetType().GetProperty("timestamp");
            
            Assert.NotNull(messageProperty);
            Assert.NotNull(timestampProperty);
            
            var message = messageProperty.GetValue(value) as string;
            var timestamp = timestampProperty.GetValue(value);
            
            Assert.Equal("HomiveSPA API is running!", message);
            Assert.IsType<DateTime>(timestamp);
        }

        /// <summary>
        /// **Feature: real-estate-listing-website, Property Test: API response consistency**
        /// **Validates: Requirements 9.1**
        /// </summary>
        [Property]
        public void Get_AlwaysReturnsConsistentStructure()
        {
            // Property: For any number of calls, the API should always return the same structure
            var controller = new TestController();

            var result = controller.Get() as OkObjectResult;
            var value = result?.Value;

            // The response should always have message and timestamp properties
            var messageProperty = value?.GetType().GetProperty("message");
            var timestampProperty = value?.GetType().GetProperty("timestamp");

            Assert.NotNull(messageProperty);
            Assert.NotNull(timestampProperty);
            
            var message = messageProperty.GetValue(value) as string;
            var timestamp = timestampProperty.GetValue(value);
            
            Assert.NotNull(message);
            Assert.NotEmpty(message);
            Assert.IsType<DateTime>(timestamp);
        }
    }
}