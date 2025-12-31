using HomiveSPA.API.Models;

namespace HomiveSPA.API.Services
{
    public interface IImageService
    {
        Task<PropertyImage> UploadImageAsync(IFormFile file, int propertyId, int displayOrder);
        Task<bool> DeleteImageAsync(int imageId, int userId);
        Task<PropertyImage?> GetImageAsync(int imageId);
        Task<IEnumerable<PropertyImage>> GetPropertyImagesAsync(int propertyId);
        Task<bool> ValidateImageAsync(IFormFile file);
        Task<string> GetImagePathAsync(string fileName);
        Task<byte[]> GetImageBytesAsync(string fileName);
    }
}