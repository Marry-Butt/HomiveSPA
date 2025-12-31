using HomiveSPA.API.Models;

namespace HomiveSPA.API.Repositories
{
    public interface IPropertyRepository
    {
        Task<Property?> GetByIdAsync(int id);
        Task<IEnumerable<Property>> GetAllAsync();
        Task<IEnumerable<Property>> GetByUserIdAsync(int userId);
        Task<IEnumerable<Property>> SearchAsync(string? location = null, decimal? minPrice = null, decimal? maxPrice = null, PropertyType? type = null);
        Task<Property> CreateAsync(Property property);
        Task<Property> UpdateAsync(Property property);
        Task<bool> DeleteAsync(int id);
        Task<bool> ExistsAsync(int id);
    }
}