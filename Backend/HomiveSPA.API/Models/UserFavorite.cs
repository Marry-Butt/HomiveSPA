namespace HomiveSPA.API.Models
{
    public class UserFavorite
    {
        public int Id { get; set; }
        
        // Foreign keys
        public int UserId { get; set; }
        public int PropertyId { get; set; }
        
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public User User { get; set; } = null!;
        public Property Property { get; set; } = null!;
    }
}