import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  MapPin,
  Heart,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  Navigation,
} from 'lucide-react';
import { toggleWishlist, setHighlightedHotelId } from '../features/hotels/hotelsSlice';
import { formatINR, getDiscountPercent } from '../utils/formatCurrency';
import './HotelCard.css';

const FALLBACK_IMAGE = '/hotel-fallback.svg';

export default function HotelCard({ hotel, onDeleteClick, isLcpPriority = false }) {
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.hotels.wishlist);
  const highlightedHotelId = useSelector((state) => state.hotels.highlightedHotelId);

  const [imgSrc, setImgSrc] = useState(hotel.image || FALLBACK_IMAGE);

  const isWishlisted = wishlist.includes(hotel.id);
  const isHighlighted = highlightedHotelId === hotel.id;
  const discount = getDiscountPercent(hotel.price, hotel.originalPrice);

  return (
    <article
      className={`hotel-card ${isHighlighted ? 'is-highlighted' : ''}`}
      onClick={() => dispatch(setHighlightedHotelId(hotel.id))}
      aria-label={hotel.title}
    >
      {/* Left section: Compact Contained Hotel Photo */}
      <div className="hotel-card-media">
        <Link
          to={`/hotels/${hotel.id}`}
          className="hotel-card-image-link"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={imgSrc}
            alt={`${hotel.title} — ${hotel.propertyType} in ${hotel.location}`}
            className="hotel-card-image"
            loading={isLcpPriority ? 'eager' : 'lazy'}
            onError={() => {
              if (imgSrc !== FALLBACK_IMAGE) {
                setImgSrc(FALLBACK_IMAGE);
              }
            }}
          />
        </Link>
        {hotel.propertyType && (
          <span className="hotel-type-badge">{hotel.propertyType}</span>
        )}
      </div>

      {/* Centre section: Hotel Details (No ratings) */}
      <div className="hotel-card-body">
        <div className="hotel-card-header">
          <h2 className="hotel-card-title">
            <Link to={`/hotels/${hotel.id}`} onClick={(e) => e.stopPropagation()}>
              {hotel.title}
            </Link>
          </h2>
          <p className="hotel-card-location">
            <MapPin size={14} aria-hidden="true" />
            <span>{hotel.location}</span>
          </p>
        </div>

        <div className="hotel-card-status-row">
          <span className="hotel-availability">
            <CheckCircle2 size={13} aria-hidden="true" />
            <span>{hotel.availabilityLabel || 'Available for Stay'}</span>
          </span>
        </div>

        <p className="hotel-card-description">{hotel.description}</p>

        {hotel.amenities?.length > 0 && (
          <ul className="hotel-amenities-list" aria-label="Hotel amenities">
            {hotel.amenities.slice(0, 5).map((amenity) => (
              <li key={amenity} className="hotel-amenity-chip">
                {amenity}
              </li>
            ))}
            {hotel.amenities.length > 5 && (
              <li className="hotel-amenity-chip hotel-amenity-more">
                +{hotel.amenities.length - 5} more
              </li>
            )}
          </ul>
        )}

        <div className="hotel-card-meta-footer">
          {hotel.distanceInfo && (
            <span className="hotel-distance">
              <Navigation size={13} aria-hidden="true" />
              <span>{hotel.distanceInfo}</span>
            </span>
          )}
          {hotel.nearbyPlaces?.length > 0 && (
            <span className="hotel-nearby-inline">
              Near: {hotel.nearbyPlaces.join(' · ')}
            </span>
          )}
        </div>
      </div>

      {/* Right section: Price in INR & Actions */}
      <div className="hotel-card-actions-col" onClick={(e) => e.stopPropagation()}>
        <div className="hotel-price-block">
          <div className="hotel-price-top">
            <span className="hotel-price-current">{formatINR(hotel.price)}</span>
            <span className="hotel-price-unit">/ night</span>
          </div>
          {hotel.originalPrice && hotel.originalPrice > hotel.price && (
            <div className="hotel-price-compare">
              <span className="hotel-price-original">{formatINR(hotel.originalPrice)}</span>
              {discount > 0 && <span className="hotel-discount-tag">{discount}% off</span>}
            </div>
          )}
          <span className="hotel-tax-note">Incl. complimentary stay perks</span>
        </div>

        <div className="hotel-buttons-stack">
          <div className="hotel-primary-row">
            <Link to={`/hotels/${hotel.id}`} className="btn btn-primary hotel-view-btn">
              <Eye size={15} aria-hidden="true" />
              <span>View Details</span>
            </Link>
            <button
              type="button"
              className={`wishlist-icon-btn ${isWishlisted ? 'is-active' : ''}`}
              aria-label={isWishlisted ? `Remove ${hotel.title} from wishlist` : `Add ${hotel.title} to wishlist`}
              aria-pressed={isWishlisted}
              onClick={() => dispatch(toggleWishlist(hotel.id))}
            >
              <Heart
                size={18}
                fill={isWishlisted ? '#F97316' : 'none'}
                color={isWishlisted ? '#F97316' : 'currentColor'}
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="hotel-crud-row">
            <Link to={`/hotels/${hotel.id}/edit`} className="btn btn-outline hotel-edit-btn">
              <Pencil size={14} aria-hidden="true" />
              <strong>Edit</strong>
            </Link>
            <button
              type="button"
              className="btn btn-danger-outline hotel-delete-btn"
              onClick={() => onDeleteClick(hotel)}
            >
              <Trash2 size={14} aria-hidden="true" />
              <strong>Delete</strong>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
