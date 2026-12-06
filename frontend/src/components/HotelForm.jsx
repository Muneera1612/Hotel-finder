import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, AlertCircle, Image as ImageIcon, MapPin } from 'lucide-react';
import {
  PROPERTY_TYPES,
  AMENITIES_OPTIONS,
  NEARBY_LOCATIONS,
  validateHotelField,
  validateHotelForm,
} from '../utils/validation';
import './HotelForm.css';

const FALLBACK_IMAGE = '/hotel-fallback.svg';

export default function HotelForm({
  mode = 'add',
  initialValues = null,
  submitting = false,
  serverErrors = {},
  onSubmit,
}) {
  const isEdit = mode === 'edit';

  const [values, setValues] = useState({
    title: '',
    description: '',
    location: '',
    latitude: '',
    longitude: '',
    price: '',
    originalPrice: '',
    starRating: '4',
    propertyType: 'Luxury Hotel',
    amenities: ['Free Wi-Fi', 'Air Conditioning'],
    nearbyPlaces: ['City Centre'],
    distanceInfo: '',
    image: null,
  });

  const [previewUrl, setPreviewUrl] = useState('');
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  useEffect(() => {
    if (isEdit && initialValues) {
      setValues({
        title: initialValues.title || '',
        description: initialValues.description || '',
        location: initialValues.location || '',
        latitude: initialValues.latitude ?? '',
        longitude: initialValues.longitude ?? '',
        price: initialValues.price ?? '',
        originalPrice: initialValues.originalPrice ?? '',
        starRating: String(initialValues.starRating || 4),
        propertyType: initialValues.propertyType || 'Luxury Hotel',
        amenities: Array.isArray(initialValues.amenities) ? initialValues.amenities : [],
        nearbyPlaces: Array.isArray(initialValues.nearbyPlaces) ? initialValues.nearbyPlaces : [],
        distanceInfo: initialValues.distanceInfo || '',
        image: null,
      });
      setPreviewUrl(initialValues.image || '');
    }
  }, [isEdit, initialValues]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const hasExistingImage = Boolean(isEdit && initialValues?.image);

  const handleFieldChange = (name, nextValue) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      const err = validateHotelField(name, nextValue, { isEdit, hasExistingImage });
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleFieldBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateHotelField(name, values[name], { isEdit, hasExistingImage });
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setTouched((prev) => ({ ...prev, image: true }));
    const err = validateHotelField('image', file, { isEdit, hasExistingImage });
    setErrors((prev) => ({ ...prev, image: err }));

    if (file && !err) {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setValues((prev) => ({ ...prev, image: file }));
      setPreviewUrl(URL.createObjectURL(file));
    } else if (!file) {
      setValues((prev) => ({ ...prev, image: null }));
      if (isEdit && initialValues?.image) {
        setPreviewUrl(initialValues.image);
      } else {
        setPreviewUrl('');
      }
    }
  };

  const handleCheckboxToggle = (field, item) => {
    setValues((prev) => {
      const list = prev[field] || [];
      const updated = list.includes(item)
        ? list.filter((x) => x !== item)
        : [...list, item];
      return { ...prev, [field]: updated };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateHotelForm(values, { isEdit, hasExistingImage });
    setErrors(validationErrors);
    setTouched({
      image: true,
      title: true,
      description: true,
      location: true,
      latitude: true,
      longitude: true,
      price: true,
      starRating: true,
      propertyType: true,
    });

    const firstErrorField = Object.keys(validationErrors)[0];
    if (firstErrorField) {
      const el = formRef.current?.querySelector(`[name="${firstErrorField}"]`);
      el?.focus();
      return;
    }

    const formData = new FormData();
    formData.append('title', values.title.trim());
    formData.append('description', values.description.trim());
    formData.append('location', values.location.trim());
    formData.append('latitude', String(values.latitude));
    formData.append('longitude', String(values.longitude));
    formData.append('price', String(values.price));
    if (values.originalPrice) {
      formData.append('originalPrice', String(values.originalPrice));
    }
    formData.append('starRating', String(values.starRating));
    formData.append('propertyType', values.propertyType);
    formData.append('amenities', JSON.stringify(values.amenities));
    formData.append('nearbyPlaces', JSON.stringify(values.nearbyPlaces));
    if (values.distanceInfo.trim()) {
      formData.append('distanceInfo', values.distanceInfo.trim());
    }
    if (values.image) {
      formData.append('image', values.image);
    }

    onSubmit(formData);
  };

  const getError = (field) => (touched[field] || errors[field] ? errors[field] : '');

  return (
    <form
      ref={formRef}
      className="hotel-form-card"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="hotel-form-heading"
    >
      <div className="hotel-form-header">
        <h1 id="hotel-form-heading">
          {isEdit ? 'Edit Hotel Details' : 'Add New Hotel Listing'}
        </h1>
        <p>
          {isEdit
            ? 'Update the property details, pricing, coordinates, or photograph below.'
            : 'Fill in the property details below to publish a hotel listing on Hotel Finder.'}
        </p>
      </div>

      <div className="form-section">
        <label htmlFor="hotel-image-input" className="form-label">
          Hotel Image <span className="req-mark" aria-hidden="true">*</span>
        </label>
        <p id="image-hint" className="form-hint">
          Upload a clear landscape photograph (JPG, PNG, WEBP, or GIF, max 5 MB).
        </p>

        <div className={`image-upload-grid ${getError('image') ? 'has-error' : ''}`}>
          <div className="image-preview-box">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={values.title ? `${values.title} preview` : 'Hotel image preview'}
                className="image-preview-img"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
            ) : (
              <div className="image-preview-placeholder">
                <ImageIcon size={32} aria-hidden="true" />
                <span>No image selected yet</span>
              </div>
            )}
          </div>

          <div className="image-upload-controls">
            <label htmlFor="hotel-image-input" className="upload-dropzone">
              <UploadCloud size={22} aria-hidden="true" />
              <span>{isEdit ? 'Change Hotel Photograph' : 'Choose Hotel Photograph'}</span>
              <small>Click to browse from your device</small>
            </label>
            <input
              id="hotel-image-input"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="visually-hidden"
              aria-describedby={getError('image') ? 'image-hint image-error' : 'image-hint'}
              aria-invalid={Boolean(getError('image'))}
              onChange={handleImageChange}
            />
            {isEdit && !values.image && initialValues?.image && (
              <span className="existing-file-note">
                Current image will be preserved unless you upload a new file.
              </span>
            )}
          </div>
        </div>
        {getError('image') && (
          <p id="image-error" className="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            <span>{getError('image')}</span>
          </p>
        )}
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label htmlFor="hotel-title" className="form-label">
            Hotel Name <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-title"
            name="title"
            type="text"
            required
            value={values.title}
            placeholder="e.g. Royal Heritage Haveli"
            aria-invalid={Boolean(getError('title'))}
            aria-describedby={getError('title') ? 'title-error' : undefined}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            onBlur={() => handleFieldBlur('title')}
            className={`form-input ${getError('title') ? 'is-invalid' : ''}`}
          />
          {getError('title') && (
            <p id="title-error" className="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{getError('title')}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="hotel-location" className="form-label">
            Location <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-location"
            name="location"
            type="text"
            required
            value={values.location}
            placeholder="e.g. Lake Pichola, Udaipur, Rajasthan"
            aria-invalid={Boolean(getError('location'))}
            aria-describedby={getError('location') ? 'location-error' : undefined}
            onChange={(e) => handleFieldChange('location', e.target.value)}
            onBlur={() => handleFieldBlur('location')}
            className={`form-input ${getError('location') ? 'is-invalid' : ''}`}
          />
          {getError('location') && (
            <p id="location-error" className="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{getError('location')}</span>
            </p>
          )}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="hotel-description" className="form-label">
          Description <span className="req-mark" aria-hidden="true">*</span>
        </label>
        <p id="desc-hint" className="form-hint">
          Summarize room comfort, views, signature hospitality, and nearby highlights (min 15 characters).
        </p>
        <textarea
          id="hotel-description"
          name="description"
          rows="4"
          required
          value={values.description}
          placeholder="Describe the property, ambiance, and stay highlights..."
          aria-invalid={Boolean(getError('description'))}
          aria-describedby={getError('description') ? 'desc-hint desc-error' : 'desc-hint'}
          onChange={(e) => handleFieldChange('description', e.target.value)}
          onBlur={() => handleFieldBlur('description')}
          className={`form-textarea ${getError('description') ? 'is-invalid' : ''}`}
        />
        {getError('description') && (
          <p id="desc-error" className="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            <span>{getError('description')}</span>
          </p>
        )}
      </div>

      <div className="form-grid-3">
        <div className="form-field">
          <label htmlFor="hotel-latitude" className="form-label">
            Latitude <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <p id="lat-hint" className="form-hint">Range: -90 to 90</p>
          <input
            id="hotel-latitude"
            name="latitude"
            type="number"
            step="any"
            required
            value={values.latitude}
            placeholder="e.g. 26.9124"
            aria-invalid={Boolean(getError('latitude'))}
            aria-describedby={getError('latitude') ? 'lat-hint lat-error' : 'lat-hint'}
            onChange={(e) => handleFieldChange('latitude', e.target.value)}
            onBlur={() => handleFieldBlur('latitude')}
            className={`form-input ${getError('latitude') ? 'is-invalid' : ''}`}
          />
          {getError('latitude') && (
            <p id="lat-error" className="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{getError('latitude')}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="hotel-longitude" className="form-label">
            Longitude <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <p id="lng-hint" className="form-hint">Range: -180 to 180</p>
          <input
            id="hotel-longitude"
            name="longitude"
            type="number"
            step="any"
            required
            value={values.longitude}
            placeholder="e.g. 75.7873"
            aria-invalid={Boolean(getError('longitude'))}
            aria-describedby={getError('longitude') ? 'lng-hint lng-error' : 'lng-hint'}
            onChange={(e) => handleFieldChange('longitude', e.target.value)}
            onBlur={() => handleFieldBlur('longitude')}
            className={`form-input ${getError('longitude') ? 'is-invalid' : ''}`}
          />
          {getError('longitude') && (
            <p id="lng-error" className="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{getError('longitude')}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="hotel-distance" className="form-label">
            Landmark Distance
          </label>
          <p id="dist-hint" className="form-hint">Optional distance note</p>
          <input
            id="hotel-distance"
            name="distanceInfo"
            type="text"
            value={values.distanceInfo}
            placeholder="e.g. 1.2 km from City Centre"
            aria-describedby="dist-hint"
            onChange={(e) => handleFieldChange('distanceInfo', e.target.value)}
            className="form-input"
          />
        </div>
      </div>

      <div className="form-grid-4">
        <div className="form-field">
          <label htmlFor="hotel-price" className="form-label">
            Price per Night (₹) <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="hotel-price"
            name="price"
            type="number"
            min="1"
            required
            value={values.price}
            placeholder="e.g. 4500"
            aria-invalid={Boolean(getError('price'))}
            aria-describedby={getError('price') ? 'price-error' : undefined}
            onChange={(e) => handleFieldChange('price', e.target.value)}
            onBlur={() => handleFieldBlur('price')}
            className={`form-input ${getError('price') ? 'is-invalid' : ''}`}
          />
          {getError('price') && (
            <p id="price-error" className="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{getError('price')}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="hotel-orig-price" className="form-label">
            Original Price (₹)
          </label>
          <input
            id="hotel-orig-price"
            name="originalPrice"
            type="number"
            min="0"
            value={values.originalPrice}
            placeholder="Optional (for discount)"
            onChange={(e) => handleFieldChange('originalPrice', e.target.value)}
            className="form-input"
          />
        </div>

        <div className="form-field">
          <label htmlFor="hotel-stars" className="form-label">
            Star Rating <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <select
            id="hotel-stars"
            name="starRating"
            value={values.starRating}
            onChange={(e) => handleFieldChange('starRating', e.target.value)}
            className="form-select"
          >
            <option value="5">5 Star</option>
            <option value="4">4 Star</option>
            <option value="3">3 Star</option>
            <option value="2">2 Star</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="hotel-property-type" className="form-label">
            Property Type <span className="req-mark" aria-hidden="true">*</span>
          </label>
          <select
            id="hotel-property-type"
            name="propertyType"
            value={values.propertyType}
            onChange={(e) => handleFieldChange('propertyType', e.target.value)}
            className="form-select"
          >
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="form-fieldset">
        <legend className="form-label">Amenities</legend>
        <div className="checkbox-pill-grid">
          {AMENITIES_OPTIONS.map((item) => {
            const checked = values.amenities.includes(item);
            return (
              <label key={item} className={`checkbox-pill ${checked ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleCheckboxToggle('amenities', item)}
                />
                <span>{item}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="form-fieldset">
        <legend className="form-label">
          <MapPin size={15} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
          Nearby Places
        </legend>
        <div className="checkbox-pill-grid">
          {NEARBY_LOCATIONS.map((place) => {
            const checked = values.nearbyPlaces.includes(place);
            return (
              <label key={place} className={`checkbox-pill ${checked ? 'is-checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleCheckboxToggle('nearbyPlaces', place)}
                />
                <span>{place}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="hotel-form-footer">
        <Link to="/hotels" className="btn btn-outline">
          Cancel
        </Link>
        <button type="submit" className="btn btn-secondary" disabled={submitting}>
          {submitting
            ? isEdit
              ? 'Saving Changes...'
              : 'Publishing Hotel...'
            : isEdit
              ? 'Update Hotel'
              : <strong>Add Hotel</strong>}
        </button>
      </div>
    </form>
  );
}
