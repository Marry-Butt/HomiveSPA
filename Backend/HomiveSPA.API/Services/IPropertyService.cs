using HomiveSPA.API.Models;

namespace HomiveSPA.API.Services
{
    public interface IPropertyService
    {
        Task<Property?> GetPropertyByIdAsync(int id);
        Task<IEnumerable<Property>> GetAllPropertiesAsync();
        Task<IEnumerable<Property>> GetPropertiesByUserIdAsync(int userId);
        Task<IEnumerable<Property>> SearchPropertiesAsync(string? location = null, decimal? minPrice = null, decimal? maxPrice = null, PropertyType? type = null);
        Task<Property> CreatePropertyAsync(Property property);
        Task<Property> UpdatePropertyAsync(Property property);
        Task<bool> DeletePropertyAsync(int id, int userId);
        Task<bool> ValidatePropertyAsync(Property property);
    }
}