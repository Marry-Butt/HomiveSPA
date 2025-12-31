export interface Property {
  id: number;
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  zipCode?: string;
  type: PropertyType;
  listingType: ListingType;
  bedrooms: number;
  bathrooms: number;
  areaSquareFeet: number;
  latitude: number;
  longitude: number;
  createdDate: string;
  updatedDate: string;
  userId: number;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string;
  images: PropertyImage[];
  isActive: boolean;
  isFeatured: boolean;
}

export interface PropertyImage {
  id: number;
  fileName: string;
  filePath: string;
  displayOrder: number;
}

export enum PropertyType {
  House = 0,
  Apartment = 1,
  Plot = 2,
  Commercial = 3,
  Villa = 4,
  Townhouse = 5
}

export enum ListingType {
  Sale = 0,
  Rent = 1,
  Buy = 2
}

export interface PropertySearchFilter {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  type?: PropertyType;
  listingType?: ListingType;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
}

export interface CreatePropertyRequest {
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  zipCode?: string;
  type: PropertyType;
  listingType: ListingType;
  bedrooms: number;
  bathrooms: number;
  areaSquareFeet: number;
  latitude: number;
  longitude: number;
  isFeatured?: boolean;
}

export interface UpdatePropertyRequest {
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  zipCode?: string;
  type: PropertyType;
  listingType: ListingType;
  bedrooms: number;
  bathrooms: number;
  areaSquareFeet: number;
  latitude: number;
  longitude: number;
  isFeatured?: boolean;
  isActive?: boolean;
}