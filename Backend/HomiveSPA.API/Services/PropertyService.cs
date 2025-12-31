using HomiveSPA.API.Models;
using HomiveSPA.API.Repositories;

namespace HomiveSPA.API.Services
{
    public class PropertyService : IPropertyService
    {
        private readonly IPropertyRepository _propertyRepository;

        public PropertyService(IPropertyRepository propertyRepository)
        {
            _propertyRepository = propertyRepository;
        }

        public async Task<Property?> GetPropertyByIdAsync(int id)
        {
            return await _propertyRepository.GetByIdAsync(id);
        }

        public async Task<IEnumerable<Property>> GetAllPropertiesAsync()
        {
            return await _propertyRepository.GetAllAsync();
        }

        public async Task<IEnumerable<Property>> GetPropertiesByUserIdAsync(int userId)
        {
            return await _propertyRepository.GetByUserIdAsync(userId);
        }

        public async Task<IEnumerable<Property>> SearchPropertiesAsync(string? location = null, decimal? minPrice = null, decimal? maxPrice = null, PropertyType? type = null)
        {
            return await _propertyRepository.SearchAsync(location, minPrice, maxPrice, type);
        }

        public async Task<Property> CreatePropertyAsync(Property property)
        {
            if (!await ValidatePropertyAsync(property))
            {
                throw new ArgumentException("Property validation failed");
            }

            return await _propertyRepository.CreateAsync(property);
        }

        public async Task<Property> UpdatePropertyAsync(Property property)
        {
            if (!await ValidatePropertyAsync(property))
            {
                throw new ArgumentException("Property validation failed");
            }

            var existingProperty = await _propertyRepository.GetByIdAsync(property.Id);
            if (existingProperty == null)
            {
                throw new InvalidOperationException("Property not found");
            }

            return await _propertyRepository.UpdateAsync(property);
        }

        public async Task<bool> DeletePropertyAsync(int id, int userId)
        {
            var property = await _propertyRepository.GetByIdAsync(id);
            if (property == null || property.UserId != userId)
            {
                return false;
            }

            return await _propertyRepository.DeleteAsync(id);
        }

        public async Task<bool> ValidatePropertyAsync(Property property)
        {
            // Basic validation
            if (string.IsNullOrWhiteSpace(property.Title) ||
                string.IsNullOrWhiteSpace(property.Description) ||
                string.IsNullOrWhiteSpace(property.Location) ||
                string.IsNullOrWhiteSpace(property.City) ||
                property.Price <= 0 ||
                property.UserId <= 0)
            {
                return false;
            }

            // Validate coordinates if provided
            if (property.Latitude != 0 || property.Longitude != 0)
            {
                if (property.Latitude < -90 || property.Latitude > 90 ||
                    property.Longitude < -180 || property.Longitude > 180)
                {
                    return false;
                }
            }

            return await Task.FromResult(true);
        }
    }
}