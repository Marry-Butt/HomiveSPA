# Design Document

## Overview

HomiveSPA is a full-stack real estate listing website built with Angular frontend and ASP.NET Core backend, using SQLite for data persistence. The system follows a layered architecture with clear separation between presentation, business logic, and data access layers. The design emphasizes responsive user experience, efficient property search capabilities, and secure user management.

## Architecture

The system follows a client-server architecture with the following components:

### Frontend (Angular)
- **Presentation Layer**: Angular components for UI rendering
- **Service Layer**: Angular services for API communication and state management
- **Routing Layer**: Angular Router for navigation and route guards
- **State Management**: RxJS for reactive data flow

### Backend (ASP.NET Core)
- **API Layer**: RESTful controllers for HTTP endpoints
- **Business Logic Layer**: Services for core business operations
- **Data Access Layer**: Entity Framework Core with Repository pattern
- **Authentication Layer**: JWT-based authentication and authorization

### Database (SQLite)
- **Relational Database**: SQLite for development and deployment simplicity
- **Entity Framework Core**: ORM for database operations
- **Migration Support**: Code-first database schema management

## Components and Interfaces

### Frontend Components

#### Core Navigation Components
- **HeaderComponent**: Main navigation menu with responsive design
- **FooterComponent**: Site footer with contact information and links
- **SidebarComponent**: Mobile-friendly navigation drawer

#### Property Components
- **PropertyListComponent**: Grid/list view of property listings with pagination
- **PropertyCardComponent**: Individual property preview card
- **PropertyDetailComponent**: Full property details with image gallery
- **PropertyGalleryComponent**: Image carousel with thumbnail navigation
- **PropertyMapComponent**: Google Maps integration for location display

#### Search and Filter Components
- **SearchBarComponent**: Main search input with autocomplete
- **FilterPanelComponent**: Advanced filtering options (price, type, location)
- **SearchResultsComponent**: Filtered property results display

#### User Management Components
- **LoginComponent**: User authentication form
- **RegisterComponent**: User registration form
- **DashboardComponent**: User dashboard for managing properties and favorites
- **ProfileComponent**: User profile management

#### Utility Components
- **ContactFormComponent**: Property inquiry and general contact forms
- **MortgageCalculatorComponent**: Mortgage payment estimation tool
- **BlogComponent**: Blog article listing and detail views
- **AboutComponent**: Agency information and team details

### Backend Controllers and Services

#### API Controllers
- **PropertiesController**: CRUD operations for property listings
- **UsersController**: User management and authentication
- **SearchController**: Property search and filtering endpoints
- **ContactController**: Contact form submission handling
- **BlogController**: Blog content management

#### Business Services
- **PropertyService**: Property business logic and validation
- **UserService**: User management and authentication logic
- **SearchService**: Search algorithm and filtering logic
- **EmailService**: Email notifications and contact form handling
- **ImageService**: Image upload, processing, and storage

#### Data Repositories
- **PropertyRepository**: Property data access operations
- **UserRepository**: User data access operations
- **BlogRepository**: Blog content data access

## Data Models

### Property Entity
```csharp
public class Property
{
    public int Id { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }
    public string Location { get; set; }
    public string City { get; set; }
    public string ZipCode { get; set; }
    public PropertyType Type { get; set; }
    public int Bedrooms { get; set; }
    public int Bathrooms { get; set; }
    public double AreaSquareFeet { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public DateTime CreatedDate { get; set; }
    public DateTime UpdatedDate { get; set; }
    public int UserId { get; set; }
    public User Owner { get; set; }
    public List<PropertyImage> Images { get; set; }
    public List<UserFavorite> Favorites { get; set; }
}
```

### User Entity
```csharp
public class User
{
    public int Id { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string PhoneNumber { get; set; }
    public DateTime CreatedDate { get; set; }
    public List<Property> Properties { get; set; }
    public List<UserFavorite> Favorites { get; set; }
}
```

### PropertyImage Entity
```csharp
public class PropertyImage
{
    public int Id { get; set; }
    public string FileName { get; set; }
    public string FilePath { get; set; }
    public int DisplayOrder { get; set; }
    public int PropertyId { get; set; }
    public Property Property { get; set; }
}
```

### Search Filter Model
```csharp
public class PropertySearchFilter
{
    public string Location { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public PropertyType? Type { get; set; }
    public int? MinBedrooms { get; set; }
    public int? MaxBedrooms { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, I'll now define the correctness properties that can be tested:

**Property 1: Property listings display required information**
*For any* property in the system, when displayed in the listings page, it should include thumbnail image, price, location, and property type
**Validates: Requirements 1.1**

**Property 2: Property details contain complete information**
*For any* property, when viewed in detail, it should display all required fields including image gallery, price, location, type, size, bedrooms, bathrooms, and description
**Validates: Requirements 1.2**

**Property 3: Properties with coordinates display maps**
*For any* property with valid latitude and longitude coordinates, the detail view should include a Google Maps display
**Validates: Requirements 1.3**

**Property 4: Multi-image properties provide gallery navigation**
*For any* property with multiple images, the gallery interface should provide navigation controls to view all photos
**Validates: Requirements 1.4**

**Property 5: Properties display contact information**
*For any* property, the detail view should include contact information for the seller or listing agent
**Validates: Requirements 1.5**

**Property 6: Location filtering returns matching properties**
*For any* location filter (city, area, or ZIP code), all returned properties should match the specified location criteria
**Validates: Requirements 2.2**

**Property 7: Price filtering respects bounds**
*For any* price range filter with minimum and maximum values, all returned properties should have prices within the specified bounds
**Validates: Requirements 2.3**

**Property 8: Type filtering returns correct types**
*For any* property type filter, all returned properties should match the selected property type
**Validates: Requirements 2.4**

**Property 9: Combined filters satisfy all criteria**
*For any* combination of search filters, all returned properties should satisfy every applied filter criterion
**Validates: Requirements 2.5**

**Property 10: Property pages include contact forms**
*For any* property detail page, it should contain a contact form with fields for name, email, phone, and message
**Validates: Requirements 3.1**

**Property 11: Valid contact forms send inquiries**
*For any* contact form submission with valid data, the system should send the inquiry to the appropriate property contact
**Validates: Requirements 3.2**

**Property 12: Invalid contact forms show validation**
*For any* contact form with missing required fields, the system should prevent submission and display validation messages
**Validates: Requirements 3.3**

**Property 13: Successful submissions show confirmation**
*For any* successfully submitted contact form, the system should display a confirmation message to the user
**Validates: Requirements 3.4**

**Property 14: Mobile gallery supports swipe navigation**
*For any* property gallery viewed on mobile devices, swipe gestures should navigate between images
**Validates: Requirements 4.3**

**Property 15: Core functionality works across screen sizes**
*For any* core system functionality, it should work consistently regardless of screen size or device type
**Validates: Requirements 4.5**

**Property 16: Valid registration creates accounts**
*For any* valid registration data (unique email and valid password), the system should create a new user account and redirect to login
**Validates: Requirements 5.2**

**Property 17: Correct credentials authenticate users**
*For any* registered user with correct login credentials, the system should authenticate them and provide access to personalized features
**Validates: Requirements 5.3**

**Property 18: Authenticated users can save favorites**
*For any* logged-in user viewing properties, they should be able to save properties as favorites and retrieve them later
**Validates: Requirements 5.4**

**Property 19: User dashboards show personal data**
*For any* authenticated user accessing their dashboard, it should display their saved favorites and their own property listings with management options
**Validates: Requirements 5.5, 6.1**

**Property 20: Image uploads validate formats**
*For any* image upload attempt, the system should accept valid image formats and reject invalid formats with appropriate error messages
**Validates: Requirements 6.3**

**Property 21: Valid listings appear in search**
*For any* property listing with all required fields completed, it should become visible in search results after saving
**Validates: Requirements 6.4**

**Property 22: Property edits persist changes**
*For any* property being edited, all field modifications should be saved and reflected in subsequent views
**Validates: Requirements 6.5**

**Property 23: Mortgage calculator computes correctly**
*For any* valid mortgage calculation parameters (price, down payment, interest rate, loan term), the system should compute the correct monthly payment
**Validates: Requirements 7.2**

**Property 24: Invalid mortgage parameters show validation**
*For any* invalid or missing mortgage calculation parameters, the system should display validation messages and prevent calculation
**Validates: Requirements 7.3**

**Property 25: Mortgage calculations show breakdown**
*For any* mortgage calculation performed, the results should include detailed breakdown of principal, interest, and total payment
**Validates: Requirements 7.4**

**Property 26: Calculator pre-fills property prices**
*For any* property detail view, accessing the mortgage calculator should pre-fill the property price in the calculation form
**Validates: Requirements 7.5**

**Property 27: Blog articles display with navigation**
*For any* blog article, clicking it should display full content and provide navigation back to the article list
**Validates: Requirements 8.2, 8.4**

**Property 28: Articles include required metadata**
*For any* blog article display, it should show publication date and article category information
**Validates: Requirements 8.3**

**Property 29: Data persistence maintains integrity**
*For any* data stored in the system, it should be retrievable unchanged and maintain referential integrity with related data
**Validates: Requirements 9.1**

**Property 30: Image storage and serving works correctly**
*For any* uploaded image, it should be stored efficiently and served with appropriate caching headers when requested
**Validates: Requirements 9.3**

**Property 31: Authentication validates securely**
*For any* authentication attempt, the system should validate credentials against the database securely without exposing sensitive information
**Validates: Requirements 9.4**

**Property 32: Database errors maintain consistency**
*For any* database operation that encounters an error, the system should handle it gracefully without corrupting existing data
**Validates: Requirements 9.5**

## Error Handling

### Frontend Error Handling
- **Network Errors**: Display user-friendly messages for API communication failures
- **Validation Errors**: Show inline validation messages for form inputs
- **Authentication Errors**: Redirect to login page with appropriate error messages
- **Image Upload Errors**: Display specific error messages for file format or size issues
- **Search Errors**: Show fallback content when search operations fail

### Backend Error Handling
- **Database Connection Errors**: Implement connection retry logic and graceful degradation
- **File Upload Errors**: Validate file types and sizes before processing
- **Authentication Errors**: Return appropriate HTTP status codes and error messages
- **Validation Errors**: Return detailed validation error responses
- **External Service Errors**: Handle Google Maps API failures gracefully

### Global Error Handling
- **Unhandled Exceptions**: Log errors and display generic error pages
- **404 Errors**: Custom not found pages with navigation options
- **500 Errors**: Server error pages with contact information
- **Rate Limiting**: Implement and handle API rate limiting

## Testing Strategy

### Unit Testing Approach
The system will use comprehensive unit testing to verify specific functionality:

- **Component Testing**: Test individual Angular components with mock dependencies
- **Service Testing**: Test business logic services with isolated unit tests
- **API Testing**: Test controller endpoints with mock data and services
- **Repository Testing**: Test data access operations with in-memory databases
- **Validation Testing**: Test form validation and data validation logic

Unit tests will focus on:
- Specific examples that demonstrate correct behavior
- Edge cases like empty inputs, boundary values, and error conditions
- Integration points between components and services
- Critical business logic and calculations

### Property-Based Testing Approach
The system will implement property-based testing using **fast-check** for JavaScript/TypeScript to verify universal properties across all inputs:

- **Property tests will run a minimum of 100 iterations** to ensure thorough coverage
- Each property-based test will be tagged with comments referencing the specific correctness property from this design document
- Property tests will use the format: **Feature: real-estate-listing-website, Property {number}: {property_text}**
- Each correctness property will be implemented by a single property-based test

Property-based tests will verify:
- Search and filtering logic across all possible input combinations
- Data persistence and retrieval consistency
- Form validation across all possible invalid inputs
- Authentication and authorization across various user states
- Image processing and storage across different file types and sizes

### Testing Framework Configuration
- **Frontend**: Jasmine and Karma for unit tests, fast-check for property-based tests
- **Backend**: xUnit for unit tests, FsCheck for property-based tests in C#
- **Integration**: End-to-end tests using Cypress for critical user workflows
- **Database**: In-memory SQLite for testing to ensure test isolation

Both unit tests and property-based tests are complementary and essential:
- Unit tests catch concrete bugs and verify specific examples
- Property tests verify general correctness across all possible inputs
- Together they provide comprehensive coverage of system behavior