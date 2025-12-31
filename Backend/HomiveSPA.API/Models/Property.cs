using System.ComponentModel.DataAnnotations;

namespace HomiveSPA.API.Models
{
    public class Property
    {
        public int Id { get; set; }
        
        [Required]
        public string Title { get; set; } = string.Empty;
        
        [Required]
        public string Description { get; set; } = string.Empty;
        
        [Required]
        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }
        
        [Required]
        public string Location { get; set; } = string.Empty;
        
        [Required]
        public string City { get; set; } = string.Empty;
        
        public string? ZipCode { get; set; }
        
        [Required]
        public PropertyType Type { get; set; }
        
        [Required]
        public ListingType ListingType { get; set; }
        
        [Range(0, int.MaxValue)]
        public int Bedrooms { get; set; }
        
        [Range(0, int.MaxValue)]
        public int Bathrooms { get; set; }
        
        [Range(0, double.MaxValue)]
        public double AreaSquareFeet { get; set; }
        
        [Range(-90, 90)]
        public double Latitude { get; set; }
        
        [Range(-180, 180)]
        public double Longitude { get; set; }
        
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        public DateTime UpdatedDate { get; set; } = DateTime.UtcNow;
        
        public bool IsActive { get; set; } = true;
        
        public bool IsFeatured { get; set; } = false;
        
        // Foreign key
        public int UserId { get; set; }
        
        // Navigation properties
        public User Owner { get; set; } = null!;
        public List<PropertyImage> Images { get; set; } = new List<PropertyImage>();
        public List<UserFavorite> Favorites { get; set; } = new List<UserFavorite>();
    }
}