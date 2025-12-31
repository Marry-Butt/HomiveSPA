using HomiveSPA.API.Data;
using HomiveSPA.API.Models;

namespace HomiveSPA.API.SeedData
{
    public static class BlogSeedData
    {
        public static async Task SeedBlogArticles(HomiveSpaDbContext context)
        {
            // Check if we already have blog articles
            if (context.BlogArticles.Any())
                return;

            // Get the first user as author (assuming we have at least one user)
            var author = context.Users.FirstOrDefault();
            if (author == null)
            {
                // Create a default author if none exists
                author = new User
                {
                    Email = "admin@homivespa.com",
                    PasswordHash = "hashed_password", // In real app, this would be properly hashed
                    FirstName = "Admin",
                    LastName = "User",
                    PhoneNumber = "+1-555-0123",
                    CreatedDate = DateTime.UtcNow
                };
                context.Users.Add(author);
                await context.SaveChangesAsync();
            }

            var articles = new List<BlogArticle>
            {
                new BlogArticle
                {
                    Title = "First-Time Home Buyer's Guide: Essential Tips for Success",
                    Summary = "Navigate the home buying process with confidence using our comprehensive guide designed specifically for first-time buyers.",
                    Content = @"Buying your first home is one of life's most significant milestones, but it can also feel overwhelming. This comprehensive guide will walk you through the essential steps to make your home buying journey successful and stress-free.

**Getting Pre-Approved for a Mortgage**

Before you start house hunting, getting pre-approved for a mortgage is crucial. This process involves a lender reviewing your financial situation and determining how much they're willing to lend you. Pre-approval gives you a clear budget and shows sellers that you're a serious buyer.

**Understanding Your Budget**

Remember that your mortgage payment isn't your only housing cost. Factor in property taxes, homeowners insurance, HOA fees, utilities, and maintenance costs. A good rule of thumb is to keep your total housing costs below 28% of your gross monthly income.

**Working with a Real Estate Agent**

A knowledgeable real estate agent can be invaluable, especially for first-time buyers. They can help you navigate the market, negotiate offers, and guide you through the closing process. Look for an agent who specializes in your target area and has experience with first-time buyers.

**The Home Inspection Process**

Never skip the home inspection! This professional assessment can reveal potential issues that might cost you thousands down the road. Use the inspection results to negotiate repairs or price adjustments with the seller.

**Closing Day Preparation**

Before closing day, do a final walk-through of the property to ensure everything is in the agreed-upon condition. Bring a certified check for your down payment and closing costs, and be prepared to sign numerous documents.",
                    Category = "Buying Tips",
                    Tags = "first-time buyer, mortgage, home inspection, real estate agent",
                    ImageUrl = "/assets/images/first-time-buyer.jpg",
                    PublishedDate = DateTime.UtcNow.AddDays(-30),
                    CreatedDate = DateTime.UtcNow.AddDays(-30),
                    UpdatedDate = DateTime.UtcNow.AddDays(-30),
                    IsPublished = true,
                    AuthorId = author.Id
                },
                new BlogArticle
                {
                    Title = "2024 Real Estate Market Trends: What Buyers and Sellers Need to Know",
                    Summary = "Stay ahead of the market with our analysis of current real estate trends and predictions for the remainder of 2024.",
                    Content = @"The real estate market continues to evolve in 2024, presenting both opportunities and challenges for buyers and sellers. Understanding current trends can help you make informed decisions about your property transactions.

**Interest Rate Impact**

Interest rates have stabilized compared to the volatility of 2023, but they remain higher than the historic lows of recent years. This has affected buyer purchasing power and has led to a more balanced market between buyers and sellers.

**Inventory Levels**

Housing inventory has gradually improved in many markets, giving buyers more options than they've had in recent years. However, desirable properties in prime locations still tend to sell quickly, especially those priced competitively.

**Regional Variations**

The market varies significantly by region. Urban areas are seeing renewed interest as remote work policies stabilize, while suburban markets that boomed during the pandemic are experiencing more normal activity levels.

**Technology Integration**

Virtual tours, digital closings, and AI-powered property valuations are becoming standard practice. Buyers expect comprehensive online information before scheduling in-person visits.

**Sustainability Focus**

Energy-efficient homes and sustainable features are increasingly important to buyers. Properties with solar panels, smart home technology, and energy-efficient appliances command premium prices.

**Investment Opportunities**

For investors, the current market presents opportunities in emerging neighborhoods and properties that need renovation. However, careful analysis of local market conditions is essential.",
                    Category = "Market Analysis",
                    Tags = "market trends, 2024, interest rates, inventory, investment",
                    ImageUrl = "/assets/images/market-trends.jpg",
                    PublishedDate = DateTime.UtcNow.AddDays(-15),
                    CreatedDate = DateTime.UtcNow.AddDays(-15),
                    UpdatedDate = DateTime.UtcNow.AddDays(-15),
                    IsPublished = true,
                    AuthorId = author.Id
                },
                new BlogArticle
                {
                    Title = "Staging Your Home for a Quick Sale: Professional Tips That Work",
                    Summary = "Learn professional staging techniques that can help your home sell faster and for a better price in today's competitive market.",
                    Content = @"Home staging is one of the most effective ways to attract buyers and achieve a faster sale at a better price. Professional staging can make your property stand out in a crowded market and help potential buyers envision themselves living in the space.

**Declutter and Depersonalize**

The first step in staging is removing personal items and excess clutter. Pack away family photos, personal collections, and unnecessary furniture. The goal is to create a clean, neutral space that allows buyers to imagine their own belongings in the home.

**Focus on Key Rooms**

Prioritize staging the most important rooms: living room, kitchen, master bedroom, and main bathroom. These spaces have the biggest impact on buyers' first impressions and purchasing decisions.

**Lighting and Color**

Maximize natural light by opening curtains and blinds. Replace dim bulbs with brighter ones and add lamps where needed. Stick to neutral colors for walls and decor – whites, grays, and beiges appeal to the broadest range of buyers.

**Furniture Arrangement**

Arrange furniture to showcase the room's functionality and flow. Create conversation areas in living spaces and ensure there's clear pathways throughout the home. If rooms feel cramped, consider removing some furniture pieces.

**Curb Appeal Matters**

Don't forget the exterior! Ensure the lawn is well-maintained, add some colorful plants or flowers, and make sure the entrance is welcoming. First impressions start before buyers even enter your home.

**Professional vs. DIY Staging**

While professional staging can be expensive, it often pays for itself through faster sales and higher prices. If budget is a concern, focus on DIY staging of key areas and consider professional consultation for the most important spaces.",
                    Category = "Selling Tips",
                    Tags = "home staging, selling tips, curb appeal, declutter, lighting",
                    ImageUrl = "/assets/images/home-staging.jpg",
                    PublishedDate = DateTime.UtcNow.AddDays(-7),
                    CreatedDate = DateTime.UtcNow.AddDays(-7),
                    UpdatedDate = DateTime.UtcNow.AddDays(-7),
                    IsPublished = true,
                    AuthorId = author.Id
                },
                new BlogArticle
                {
                    Title = "Understanding Property Investment: Building Wealth Through Real Estate",
                    Summary = "Explore different real estate investment strategies and learn how to build long-term wealth through property investments.",
                    Content = @"Real estate investment remains one of the most reliable ways to build long-term wealth. Whether you're looking for passive income or capital appreciation, understanding different investment strategies can help you make informed decisions.

**Rental Properties**

Purchasing rental properties can provide steady monthly income while building equity over time. Look for properties in areas with strong rental demand, good schools, and growing job markets. Calculate potential returns carefully, including all expenses like maintenance, taxes, and vacancy periods.

**Fix and Flip**

This strategy involves purchasing undervalued properties, renovating them, and selling for a profit. Success requires good market knowledge, reliable contractors, and sufficient capital to handle unexpected costs. It's more hands-on but can provide quicker returns than rental properties.

**Real Estate Investment Trusts (REITs)**

For those who want real estate exposure without direct property ownership, REITs offer a way to invest in real estate through the stock market. They provide liquidity and professional management but offer less control over individual properties.

**Location Analysis**

The old adage 'location, location, location' is especially true for investments. Research neighborhood trends, planned developments, school districts, and economic factors that could affect property values. Areas with job growth and infrastructure improvements often see strong appreciation.

**Financing Strategies**

Investment properties typically require larger down payments and have higher interest rates than primary residences. Explore different financing options and consider how leverage can amplify both returns and risks.

**Tax Considerations**

Real estate investments offer various tax benefits, including depreciation deductions and the ability to defer capital gains through 1031 exchanges. Consult with a tax professional to understand how these benefits apply to your situation.",
                    Category = "Investment",
                    Tags = "real estate investment, rental properties, REITs, fix and flip, financing",
                    ImageUrl = "/assets/images/property-investment.jpg",
                    PublishedDate = DateTime.UtcNow.AddDays(-3),
                    CreatedDate = DateTime.UtcNow.AddDays(-3),
                    UpdatedDate = DateTime.UtcNow.AddDays(-3),
                    IsPublished = true,
                    AuthorId = author.Id
                }
            };

            context.BlogArticles.AddRange(articles);
            await context.SaveChangesAsync();
        }
    }
}