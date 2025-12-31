using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Data;
using HomiveSPA.API.Models;

namespace HomiveSPA.API.Repositories
{
    public class PropertyRepository : IPropertyRepository
    {
        private readonly HomiveSpaDbContext _context;

        public PropertyRepository(HomiveSpaDbContext context)
        {
            _context = context;
        }

        public async Task<Property?> GetByIdAsync(int id)
        {
            return await _context.Properties
                .Include(p => p.Owner)
                .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
                .AsNoTracking() // Optimize for read-only scenarios
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<IEnumerable<Property>> GetAllAsync()
        {
            return await _context.Properties
                .Include(p => p.Owner)
                .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
                .OrderByDescending(p => p.CreatedDate)
                .AsNoTracking() // Optimize for read-only scenarios
                .ToListAsync();
        }

        public async Task<IEnumerable<Property>> GetByUserIdAsync(int userId)
        {
            return await _context.Properties
                .Include(p => p.Owner)
                .Include(p => p.Images)
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.CreatedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Property>> SearchAsync(string? location = null, decimal? minPrice = null, decimal? maxPrice = null, PropertyType? type = null)
        {
            var query = _context.Properties
                .Include(p => p.Owner)
                .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
                .AsNoTracking() // Optimize for read-only scenarios
                .AsQueryable();

            // Apply filters in order of selectivity (most selective first)
            if (type.HasValue)
            {
                query = query.Where(p => p.Type == type.Value);
            }

            if (minPrice.HasValue)
            {
                query = query.Where(p => p.Price >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(p => p.Price <= maxPrice.Value);
            }

            if (!string.IsNullOrEmpty(location))
            {
                var lowerLocation = location.ToLower();
                query = query.Where(p => p.City.ToLower().Contains(lowerLocation) || 
                                        p.Location.ToLower().Contains(lowerLocation) || 
                                        (p.ZipCode != null && p.ZipCode.ToLower().Contains(lowerLocation)));
            }

            return await query.OrderByDescending(p => p.CreatedDate).ToListAsync();
        }

        public async Task<Property> CreateAsync(Property property)
        {
            property.CreatedDate = DateTime.UtcNow;
            property.UpdatedDate = DateTime.UtcNow;
            
            _context.Properties.Add(property);
            await _context.SaveChangesAsync();
            
            return await GetByIdAsync(property.Id) ?? property;
        }

        public async Task<Property> UpdateAsync(Property property)
        {
            property.UpdatedDate = DateTime.UtcNow;
            
            _context.Properties.Update(property);
            await _context.SaveChangesAsync();
            
            return await GetByIdAsync(property.Id) ?? property;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var property = await _context.Properties.FindAsync(id);
            if (property == null)
                return false;

            _context.Properties.Remove(property);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.Properties.AnyAsync(p => p.Id == id);
        }
    }
}