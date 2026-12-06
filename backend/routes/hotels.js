import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { readHotels, writeHotels } from '../utils/db.js';
import { uploadHotelImage, UPLOADS_DIR } from '../middleware/upload.js';

const router = express.Router();

function parseStringList(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.flatMap((v) => parseStringList(v));
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? parsed.map((item) => String(item).trim()).filter(Boolean)
          : [];
      } catch {
        // Fallback to comma split
      }
    }
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

async function safeDeleteUploadedImage(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return;
  if (!imagePath.startsWith('/uploads/') || imagePath.startsWith('/uploads/demo/')) {
    return;
  }
  const filename = path.basename(imagePath);
  const fullPath = path.join(UPLOADS_DIR, filename);
  try {
    await fs.unlink(fullPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(`Failed to remove image ${fullPath}:`, err.message);
    }
  }
}

function validateHotelPayload(body, { requireImage, hasUploadedFile, existingImage }) {
  const errors = {};
  const title = (body.title || '').trim();
  const description = (body.description || '').trim();
  const location = (body.location || '').trim();
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const price = Number(body.price);
  const originalPrice = body.originalPrice ? Number(body.originalPrice) : null;
  const starRating = body.starRating ? Number(body.starRating) : 4;
  const propertyType = (body.propertyType || 'Luxury Hotel').trim();
  const amenities = parseStringList(body.amenities);
  const nearbyPlaces = parseStringList(body.nearbyPlaces);

  if (!title) errors.title = 'Hotel name is required.';
  if (!description) errors.description = 'Description is required.';
  if (!location) errors.location = 'Location is required.';

  if (body.latitude === undefined || body.latitude === '' || Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    errors.latitude = 'Latitude must be a number between -90 and 90.';
  }

  if (body.longitude === undefined || body.longitude === '' || Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    errors.longitude = 'Longitude must be a number between -180 and 180.';
  }

  if (body.price === undefined || body.price === '' || Number.isNaN(price) || price <= 0) {
    errors.price = 'Price per night must be greater than 0.';
  }

  if (Number.isNaN(starRating) || starRating < 1 || starRating > 5) {
    errors.starRating = 'Star rating must be between 1 and 5.';
  }

  if (requireImage && !hasUploadedFile && !existingImage) {
    errors.image = 'Please upload a valid hotel image.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      description,
      location,
      latitude,
      longitude,
      price: Math.round(price),
      originalPrice: originalPrice && originalPrice > price ? Math.round(originalPrice) : null,
      starRating,
      propertyType,
      amenities,
      nearbyPlaces,
    },
  };
}

router.get('/', async (req, res, next) => {
  try {
    const hotels = await readHotels();

    const searchQuery = (req.query.search || req.query.title || '').trim().toLowerCase();
    const locationQuery = (req.query.location || '').trim().toLowerCase();
    const minPrice = req.query.minPrice !== undefined && req.query.minPrice !== '' ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice !== undefined && req.query.maxPrice !== '' ? Number(req.query.maxPrice) : null;
    const propertyTypes = parseStringList(req.query.propertyType).map((s) => s.toLowerCase());
    const starRatings = parseStringList(req.query.starRating).map(Number).filter((n) => !Number.isNaN(n));
    const amenities = parseStringList(req.query.amenities).map((s) => s.toLowerCase());
    const nearbyFilters = parseStringList(req.query.nearby || req.query.nearbyLocation).map((s) => s.toLowerCase());
    const sort = (req.query.sort || '').trim();

    let filtered = hotels.filter((hotel) => {
      if (searchQuery) {
        const titleMatch = hotel.title.toLowerCase().includes(searchQuery);
        const locMatch = hotel.location.toLowerCase().includes(searchQuery);
        const descMatch = hotel.description.toLowerCase().includes(searchQuery);
        if (!titleMatch && !locMatch && !descMatch) return false;
      }

      if (locationQuery) {
        if (!hotel.location.toLowerCase().includes(locationQuery)) return false;
      }

      if (minPrice !== null && !Number.isNaN(minPrice) && hotel.price < minPrice) {
        return false;
      }

      if (maxPrice !== null && !Number.isNaN(maxPrice) && hotel.price > maxPrice) {
        return false;
      }

      if (propertyTypes.length > 0) {
        if (!propertyTypes.includes((hotel.propertyType || '').toLowerCase())) return false;
      }

      if (starRatings.length > 0) {
        if (!starRatings.includes(Number(hotel.starRating))) return false;
      }

      if (amenities.length > 0) {
        const hotelAmenities = (hotel.amenities || []).map((a) => a.toLowerCase());
        const hasAllAmenities = amenities.every((reqAmenity) => hotelAmenities.includes(reqAmenity));
        if (!hasAllAmenities) return false;
      }

      if (nearbyFilters.length > 0) {
        const hotelNearby = (hotel.nearbyPlaces || []).map((n) => n.toLowerCase());
        const hasMatchingNearby = nearbyFilters.some((reqNearby) => hotelNearby.includes(reqNearby));
        if (!hasMatchingNearby) return false;
      }

      return true;
    });

    if (sort === 'price_asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    const total = filtered.length;
    const rawLimit = req.query.limit;
    const limit = rawLimit === 'all' ? total || 100 : Math.max(1, Number(rawLimit) || 5);
    const offset = Math.max(0, Number(req.query.offset) || 0);

    const paginated = rawLimit === 'all' ? filtered : filtered.slice(offset, offset + limit);

    res.json({
      hotels: paginated,
      total,
      limit,
      offset,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const hotels = await readHotels();
    const hotel = hotels.find((h) => String(h.id) === String(req.params.id));
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }
    res.json({ hotel });
  } catch (err) {
    next(err);
  }
});

router.post('/', uploadHotelImage.single('image'), async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateHotelPayload(req.body, {
      requireImage: true,
      hasUploadedFile: Boolean(req.file),
      existingImage: req.body.imageUrl || null,
    });

    if (!isValid) {
      if (req.file) {
        await safeDeleteUploadedImage(`/uploads/${req.file.filename}`);
      }
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const hotels = await readHotels();
    const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl;

    const newHotel = {
      id: crypto.randomUUID(),
      ...data,
      image: imagePath,
      gallery: [imagePath],
      distanceInfo: req.body.distanceInfo || 'Near city landmarks',
      availabilityLabel: req.body.availabilityLabel || 'Available for Stay',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    hotels.unshift(newHotel);
    await writeHotels(hotels);

    res.status(201).json({
      message: 'Hotel added successfully.',
      hotel: newHotel,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', uploadHotelImage.single('image'), async (req, res, next) => {
  try {
    const hotels = await readHotels();
    const index = hotels.findIndex((h) => String(h.id) === String(req.params.id));

    if (index === -1) {
      if (req.file) {
        await safeDeleteUploadedImage(`/uploads/${req.file.filename}`);
      }
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    const existing = hotels[index];
    const { isValid, errors, data } = validateHotelPayload(req.body, {
      requireImage: false,
      hasUploadedFile: Boolean(req.file),
      existingImage: existing.image,
    });

    if (!isValid) {
      if (req.file) {
        await safeDeleteUploadedImage(`/uploads/${req.file.filename}`);
      }
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    let nextImage = existing.image;
    let nextGallery = Array.isArray(existing.gallery) ? [...existing.gallery] : [existing.image];

    if (req.file) {
      nextImage = `/uploads/${req.file.filename}`;
      nextGallery = [nextImage, ...nextGallery.filter((img) => img !== existing.image)];
      await safeDeleteUploadedImage(existing.image);
    }

    const updatedHotel = {
      ...existing,
      ...data,
      image: nextImage,
      gallery: nextGallery.length > 0 ? nextGallery : [nextImage],
      distanceInfo: req.body.distanceInfo || existing.distanceInfo,
      availabilityLabel: req.body.availabilityLabel || existing.availabilityLabel,
      updatedAt: new Date().toISOString(),
    };

    hotels[index] = updatedHotel;
    await writeHotels(hotels);

    res.json({
      message: 'Hotel updated successfully.',
      hotel: updatedHotel,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const hotels = await readHotels();
    const index = hotels.findIndex((h) => String(h.id) === String(req.params.id));

    if (index === -1) {
      return res.status(404).json({ message: 'Hotel not found.' });
    }

    const [removed] = hotels.splice(index, 1);
    await writeHotels(hotels);
    await safeDeleteUploadedImage(removed.image);

    res.json({
      message: 'Hotel deleted successfully.',
      deletedId: removed.id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
