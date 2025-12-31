using HomiveSPA.API.Models;

namespace HomiveSPA.API.DTOs
{
    public class PropertyDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Location { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string? ZipCode { get; set; }
        public PropertyType Type { get; set; }
        public int Bedrooms { get; set; }
        public int Bathrooms { get; set; }
        public double AreaSquareFeet { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime UpdatedDate { get; set; }
        public int UserId { get; set; }
        public string OwnerName { get; set; } = string.Empty;
        public string OwnerEmail { get; set; } = string.Empty;
        public string? OwnerPhone { get; set; }
        public List<PropertyImageDto> Images { get; set; } = new List<PropertyImageDto>();
    }

    public class PropertyImageDto
    {
        public int Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
    }

    public class CreatePropertyDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Location { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string? ZipCode { get; set; }
        public PropertyType Type { get; set; }
        public int Bedrooms { get; set; }
        public int Bathrooms { get; set; }
        public double AreaSquareFeet { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }

    public class UpdatePropertyDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Location { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string? ZipCode { get; set; }
        public PropertyType Type { get; set; }
        public int Bedrooms { get; set; }
        public int Bathrooms { get; set; }
        public double AreaSquareFeet { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }

    public class PropertySearchDto
    {
        public string? Location { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public PropertyType? Type { get; set; }
    }
}