using Microsoft.EntityFrameworkCore;
using HomiveSPA.API.Models;

namespace HomiveSPA.API.Data
{
    public class HomiveSpaDbContext : DbContext
    {
        public HomiveSpaDbContext(DbContextOptions<HomiveSpaDbContext> options) : base(options)
        {
        }

        // DbSets for entities
        public DbSet<User> Users { get; set; }
        public DbSet<Property> Properties { get; set; }
        public DbSet<PropertyImage> PropertyImages { get; set; }
        public DbSet<UserFavorite> UserFavorites { get; set; }
        public DbSet<ContactInquiry> ContactInquiries { get; set; }
        public DbSet<BlogArticle> BlogArticles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Configure User entity
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Email).HasMaxLength(255);
                entity.Property(u => u.FirstName).HasMaxLength(100);
                entity.Property(u => u.LastName).HasMaxLength(100);
                entity.Property(u => u.PhoneNumber).HasMaxLength(20);
            });

            // Configure Property entity
            modelBuilder.Entity<Property>(entity =>
            {
                entity.HasKey(p => p.Id);
                entity.Property(p => p.Title).HasMaxLength(200);
                entity.Property(p => p.Description).HasMaxLength(2000);
                entity.Property(p => p.Location).HasMaxLength(500);
                entity.Property(p => p.City).HasMaxLength(100);
                entity.Property(p => p.ZipCode).HasMaxLength(20);
                entity.Property(p => p.Price).HasPrecision(18, 2);
                
                // Add indexes for better query performance
                entity.HasIndex(p => p.City);
                entity.HasIndex(p => p.Type);
                entity.HasIndex(p => p.Price);
                entity.HasIndex(p => new { p.City, p.Type });
                entity.HasIndex(p => new { p.Price, p.Type });
                entity.HasIndex(p => p.CreatedDate);
                entity.HasIndex(p => p.UserId);
                
                // Configure relationship with User
                entity.HasOne(p => p.Owner)
                      .WithMany(u => u.Properties)
                      .HasForeignKey(p => p.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure PropertyImage entity
            modelBuilder.Entity<PropertyImage>(entity =>
            {
                entity.HasKey(pi => pi.Id);
                entity.Property(pi => pi.FileName).HasMaxLength(255);
                entity.Property(pi => pi.FilePath).HasMaxLength(500);
                
                // Configure relationship with Property
                entity.HasOne(pi => pi.Property)
                      .WithMany(p => p.Images)
                      .HasForeignKey(pi => pi.PropertyId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure UserFavorite entity
            modelBuilder.Entity<UserFavorite>(entity =>
            {
                entity.HasKey(uf => uf.Id);
                
                // Configure composite unique index to prevent duplicate favorites
                entity.HasIndex(uf => new { uf.UserId, uf.PropertyId }).IsUnique();
                
                // Configure relationship with User
                entity.HasOne(uf => uf.User)
                      .WithMany(u => u.Favorites)
                      .HasForeignKey(uf => uf.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
                
                // Configure relationship with Property
                entity.HasOne(uf => uf.Property)
                      .WithMany(p => p.Favorites)
                      .HasForeignKey(uf => uf.PropertyId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure ContactInquiry entity
            modelBuilder.Entity<ContactInquiry>(entity =>
            {
                entity.HasKey(ci => ci.Id);
                entity.Property(ci => ci.Name).HasMaxLength(100);
                entity.Property(ci => ci.Email).HasMaxLength(255);
                entity.Property(ci => ci.Phone).HasMaxLength(20);
                entity.Property(ci => ci.Message).HasMaxLength(2000);
                
                // Configure optional relationship with Property
                entity.HasOne(ci => ci.Property)
                      .WithMany()
                      .HasForeignKey(ci => ci.PropertyId)
                      .OnDelete(DeleteBehavior.SetNull);
            });

            // Configure BlogArticle entity
            modelBuilder.Entity<BlogArticle>(entity =>
            {
                entity.HasKey(ba => ba.Id);
                entity.Property(ba => ba.Title).HasMaxLength(200);
                entity.Property(ba => ba.Summary).HasMaxLength(500);
                entity.Property(ba => ba.Category).HasMaxLength(100);
                entity.Property(ba => ba.Tags).HasMaxLength(1000);
                entity.Property(ba => ba.ImageUrl).HasMaxLength(500);
                
                // Configure relationship with User (Author)
                entity.HasOne(ba => ba.Author)
                      .WithMany()
                      .HasForeignKey(ba => ba.AuthorId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}