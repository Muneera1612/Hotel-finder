import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  MapPin,
  CheckCircle2,
  Compass,
  Pencil,
  Trash2,
  Heart,
  Navigation,
  Building2,
} from 'lucide-react';
import HotelMap from '../components/HotelMap';
import DeleteModal from '../components/DeleteModal';
import {
  fetchHotelById,
  deleteHotel,
  toggleWishlist,
  clearSelectedHotel,
  setHighlightedHotelId,
  addToast,
} from '../features/hotels/hotelsSlice';
import { formatINR, getDiscountPercent } from '../utils/formatCurrency';
import './HotelDetailPage.css';

const FALLBACK_IMAGE = '/hotel-fallback.svg';

export default function HotelDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedHotel, detailLoading, error, wishlist } = useSelector((state) => state.hotels);

  const [activeImage, setActiveImage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    dispatch(setHighlightedHotelId(id));
    return () => {
      dispatch(clearSelectedHotel());
      dispatch(setHighlightedHotelId(null));
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedHotel) {
      setActiveImage(selectedHotel.image || FALLBACK_IMAGE);
    }
  }, [selectedHotel]);

  const handleConfirmDelete = async () => {
    if (!selectedHotel) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteHotel(selectedHotel.id)).unwrap();
      dispatch(
        addToast({
          type: 'success',
          message: `"${selectedHotel.title}" was deleted successfully.`,
        })
      );
      setDeleteOpen(false);
      navigate('/hotels');
    } catch (errMsg) {
      dispatch(
        addToast({
          type: 'error',
          message: errMsg || 'Failed to delete hotel.',
        })
      );
    } finally {
      setIsDeleting(false);
    }
  };

  if (detailLoading) {
    return (
      <div className="container detail-page-wrap">
        <div className="detail-loading-card">Loading hotel details...</div>
      </div>
    );
  }

  if (error || !selectedHotel) {
    return (
      <div className="container detail-page-wrap">
        <Helmet>
          <title>Hotel Not Found — Hotel Finder</title>
        </Helmet>
        <div className="detail-error-card">
          <h1>Hotel Not Found</h1>
          <p>{error || 'The requested hotel listing could not be found.'}</p>
          <Link to="/hotels" className="btn btn-primary">
            Back to Explore Hotels
          </Link>
        </div>
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set([selectedHotel.image, ...(selectedHotel.gallery || [])].filter(Boolean))
  );
  const isWishlisted = wishlist.includes(selectedHotel.id);
  const discount = getDiscountPercent(selectedHotel.price, selectedHotel.originalPrice);

  return (
    <>
      <Helmet>
        <title>{`${selectedHotel.title} — Hotel Finder`}</title>
        <meta
          name="description"
          content={`${selectedHotel.title} in ${selectedHotel.location}. ${selectedHotel.description.slice(0, 150)}`}
        />
      </Helmet>

      <div className="container detail-page-wrap">
        <div className="detail-top-bar">
          <Link to="/hotels" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Explore Hotels</span>
          </Link>

          <div className="detail-top-actions">
            <button
              type="button"
              className={`btn btn-outline btn-sm ${isWishlisted ? 'is-wishlisted' : ''}`}
              aria-pressed={isWishlisted}
              onClick={() => dispatch(toggleWishlist(selectedHotel.id))}
            >
              <Heart
                size={15}
                fill={isWishlisted ? '#F97316' : 'none'}
                color={isWishlisted ? '#F97316' : 'currentColor'}
                aria-hidden="true"
              />
              <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
            </button>

            <Link to={`/hotels/${selectedHotel.id}/edit`} className="btn btn-outline btn-sm">
              <Pencil size={14} aria-hidden="true" />
              <strong>Edit</strong>
            </Link>

            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={14} aria-hidden="true" />
              <strong>Delete</strong>
            </button>
          </div>
        </div>

        <div className="detail-main-grid">
          <section className="detail-gallery-section" aria-label="Hotel photo gallery">
            <div className="detail-hero-img-box">
              <img
                src={activeImage || FALLBACK_IMAGE}
                alt={`${selectedHotel.title} — ${selectedHotel.propertyType} in ${selectedHotel.location}`}
                className="detail-hero-img"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <span className="detail-type-pill">
                <Building2 size={14} aria-hidden="true" />
                <span>{selectedHotel.propertyType}</span>
              </span>
            </div>

            {galleryImages.length > 1 && (
              <div className="detail-thumb-row">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    className={`detail-thumb-btn ${activeImage === imgUrl ? 'is-active' : ''}`}
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View photo ${idx + 1} of ${selectedHotel.title}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${selectedHotel.title} view ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="detail-info-card">
            <div className="detail-badges-row">
              <span className="detail-avail-badge">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{selectedHotel.availabilityLabel || 'Available for Stay'}</span>
              </span>
            </div>

            <h1 className="detail-title">{selectedHotel.title}</h1>

            <p className="detail-location">
              <MapPin size={17} aria-hidden="true" />
              <span>{selectedHotel.location}</span>
            </p>

            {selectedHotel.distanceInfo && (
              <p className="detail-distance">
                <Navigation size={15} aria-hidden="true" />
                <span>{selectedHotel.distanceInfo}</span>
              </p>
            )}

            <div className="detail-price-panel">
              <div>
                <div className="detail-price-main">
                  <span className="detail-price-amount">{formatINR(selectedHotel.price)}</span>
                  <span className="detail-price-unit"> / night</span>
                </div>
                {selectedHotel.originalPrice && selectedHotel.originalPrice > selectedHotel.price && (
                  <div className="detail-price-savings">
                    <span className="detail-orig-price">
                      {formatINR(selectedHotel.originalPrice)}
                    </span>
                    {discount > 0 && <span className="detail-discount-badge">{discount}% off</span>}
                  </div>
                )}
              </div>
              <div className="detail-coords-box">
                <span className="coords-label">
                  <Compass size={14} aria-hidden="true" />
                  Coordinates
                </span>
                <strong>
                  {Number(selectedHotel.latitude).toFixed(4)}, {Number(selectedHotel.longitude).toFixed(4)}
                </strong>
              </div>
            </div>

            <div className="detail-section-block">
              <h2>About this Property</h2>
              <p className="detail-description">{selectedHotel.description}</p>
            </div>

            {selectedHotel.amenities?.length > 0 && (
              <div className="detail-section-block">
                <h2>Amenities</h2>
                <ul className="detail-chips-list">
                  {selectedHotel.amenities.map((item) => (
                    <li key={item} className="detail-amenity-pill">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedHotel.nearbyPlaces?.length > 0 && (
              <div className="detail-section-block">
                <h2>Nearby Places &amp; Transit</h2>
                <ul className="detail-chips-list">
                  {selectedHotel.nearbyPlaces.map((place) => (
                    <li key={place} className="detail-nearby-pill">
                      <MapPin size={14} aria-hidden="true" />
                      <span>{place}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        <section className="detail-map-section" aria-label="Hotel coordinates on map">
          <HotelMap
            hotels={[selectedHotel]}
            height="400px"
            singleHotelMode={true}
            title={`Location Map — ${selectedHotel.title}`}
          />
        </section>
      </div>

      <DeleteModal
        isOpen={deleteOpen}
        hotelTitle={selectedHotel.title}
        isDeleting={isDeleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
