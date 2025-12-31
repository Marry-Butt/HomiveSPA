using System.ComponentModel.DataAnnotations;

namespace HomiveSPA.API.Models
{
    public class PropertyImage
    {
        public int Id { get; set; }
        
        [Required]
        public string FileName { get; set; } = string.Empty;
        
        [Required]
        public string FilePath { get; set; } = string.Empty;
        
        [Range(0, int.MaxValue)]
        public int DisplayOrder { get; set; }
        
        // Foreign key
        public int PropertyId { get; set; }
        
        // Navigation property
        public Property Property { get; set; } = null!;
    }
}