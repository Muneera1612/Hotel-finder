const VALID_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const PROPERTY_TYPES = [
  'Luxury Hotel',
  'Budget Hotel',
  'Resort',
  'Boutique Hotel',
  'Heritage Hotel',
];

export const AMENITIES_OPTIONS = [
  'Free Wi-Fi',
  'Swimming Pool',
  'Restaurant',
  'Parking',
  'Air Conditioning',
  'Gym',
  'Spa',
  'Breakfast',
];

export const NEARBY_LOCATIONS = [
  'City Centre',
  'Airport',
  'Railway Station',
  'Bus Stand',
  'Beach',
  'Tourist Attractions',
];

export function validateHotelField(name, value, { isEdit = false, hasExistingImage = false } = {}) {
  switch (name) {
    case 'title':
      if (!String(value || '').trim()) return 'Hotel name cannot be empty.';
      if (String(value).trim().length < 3) return 'Hotel name must be at least 3 characters.';
      return '';
    case 'description':
      if (!String(value || '').trim()) return 'Description cannot be empty.';
      if (String(value).trim().length < 15) return 'Please provide at least 15 characters describing the hotel.';
      return '';
    case 'location':
      if (!String(value || '').trim()) return 'Location is required.';
      return '';
    case 'latitude': {
      if (value === '' || value === null || value === undefined) return 'Latitude is required.';
      const num = Number(value);
      if (Number.isNaN(num) || num < -90 || num > 90) {
        return 'Latitude must be between -90 and 90.';
      }
      return '';
    }
    case 'longitude': {
      if (value === '' || value === null || value === undefined) return 'Longitude is required.';
      const num = Number(value);
      if (Number.isNaN(num) || num < -180 || num > 180) {
        return 'Longitude must be between -180 and 180.';
      }
      return '';
    }
    case 'price': {
      if (value === '' || value === null || value === undefined) return 'Price per night is required.';
      const num = Number(value);
      if (Number.isNaN(num) || num <= 0) {
        return 'Price must be greater than ₹0.';
      }
      return '';
    }
    case 'starRating': {
      const num = Number(value);
      if (Number.isNaN(num) || num < 1 || num > 5) return 'Please select a star rating.';
      return '';
    }
    case 'propertyType':
      if (!String(value || '').trim()) return 'Please select a property type.';
      return '';
    case 'image':
      if (!value) {
        if (isEdit && hasExistingImage) return '';
        return 'Please upload a valid hotel image.';
      }
      if (!VALID_IMAGE_TYPES.has(value.type)) {
        return 'Image must be JPG, PNG, WEBP, or GIF.';
      }
      if (value.size > 5 * 1024 * 1024) {
        return 'Image file size must be 5 MB or less.';
      }
      return '';
    default:
      return '';
  }
}

export function validateHotelForm(values, options = {}) {
  const fields = [
    'image',
    'title',
    'description',
    'location',
    'latitude',
    'longitude',
    'price',
    'starRating',
    'propertyType',
  ];
  const errors = {};
  for (const field of fields) {
    const err = validateHotelField(field, values[field], options);
    if (err) errors[field] = err;
  }
  return errors;
}
