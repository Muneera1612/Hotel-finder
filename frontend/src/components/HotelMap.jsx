import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, AlertCircle, Eye } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { setHighlightedHotelId, addToast } from '../features/hotels/hotelsSlice';
import { formatINR } from '../utils/formatCurrency';
import './HotelMap.css';

const DEFAULT_CENTER = [21.1458, 79.0882];
const FALLBACK_IMAGE = '/hotel-fallback.svg';

function createHotelIcon(price, isHighlighted) {
  return L.divIcon({
    className: 'hotel-pin-wrapper',
    html: `<div class="hotel-map-pin ${isHighlighted ? 'is-active' : ''}"><span>${formatINR(price)}</span></div>`,
    iconSize: [72, 28],
    iconAnchor: [36, 28],
    popupAnchor: [0, -28],
  });
}

const userLocationIcon = L.divIcon({
  className: 'hotel-pin-wrapper',
  html: '<div class="user-location-pin" title="Your Current Location"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12],
});

function MapController({ hotels, highlightedHotelId, userPosition, singleHotelMode }) {
  const map = useMap();

  useEffect(() => {
    if (userPosition) {
      map.flyTo([userPosition.lat, userPosition.lng], 12, { duration: 0.9 });
      return;
    }

    if (highlightedHotelId) {
      const target = hotels.find((h) => h.id === highlightedHotelId);
      if (target) {
        map.flyTo([target.latitude, target.longitude], singleHotelMode ? 14 : 11, { duration: 0.7 });
      }
      return;
    }

    if (hotels.length === 1) {
      map.setView([hotels[0].latitude, hotels[0].longitude], singleHotelMode ? 14 : 10);
    } else if (hotels.length > 1) {
      const bounds = L.latLngBounds(hotels.map((h) => [h.latitude, h.longitude]));
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    } else {
      map.setView(DEFAULT_CENTER, 5);
    }
  }, [hotels, highlightedHotelId, userPosition, singleHotelMode, map]);

  return null;
}

export default function HotelMap({
  hotels = [],
  height = '480px',
  singleHotelMode = false,
  title = 'Interactive Map',
}) {
  const dispatch = useDispatch();
  const highlightedHotelId = useSelector((state) => state.hotels.highlightedHotelId);

  const [userPosition, setUserPosition] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const handleShowMyLocation = () => {
    setGeoError('');

    if (!('geolocation' in navigator)) {
      const msg = 'Geolocation is not supported by your browser.';
      setGeoError(msg);
      dispatch(addToast({ type: 'error', message: msg }));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        dispatch(addToast({ type: 'info', message: 'Centered map on your current location.' }));
      },
      (err) => {
        setLocating(false);
        let msg = 'Unable to retrieve your location.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Showing hotel locations without your position.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = 'Location information is currently unavailable.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'Location request timed out. Please try again.';
        }
        setGeoError(msg);
        dispatch(addToast({ type: 'error', message: msg }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const initialCenter =
    hotels.length > 0 ? [hotels[0].latitude, hotels[0].longitude] : DEFAULT_CENTER;

  return (
    <section className="hotel-map-panel" aria-label={title}>
      <div className="hotel-map-toolbar">
        <div className="hotel-map-heading">
          <h2>{title}</h2>
          <span>{hotels.length} {hotels.length === 1 ? 'property' : 'properties'} pinned</span>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm show-location-btn"
          onClick={handleShowMyLocation}
          disabled={locating}
        >
          <LocateFixed size={15} aria-hidden="true" />
          <span>{locating ? 'Locating...' : 'Show My Location'}</span>
        </button>
      </div>

      {geoError && (
        <div className="geo-error-banner" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{geoError}</span>
        </div>
      )}

      <div className="hotel-map-canvas" style={{ height }}>
        <MapContainer
          center={initialCenter}
          zoom={singleHotelMode ? 14 : 5}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController
            hotels={hotels}
            highlightedHotelId={highlightedHotelId}
            userPosition={userPosition}
            singleHotelMode={singleHotelMode}
          />

          {hotels.map((hotel) => (
            <Marker
              key={hotel.id}
              position={[hotel.latitude, hotel.longitude]}
              icon={createHotelIcon(hotel.price, highlightedHotelId === hotel.id)}
              eventHandlers={{
                click: () => dispatch(setHighlightedHotelId(hotel.id)),
              }}
            >
              <Popup minWidth={210} maxWidth={250}>
                <div className="map-popup-card">
                  <img
                    src={hotel.image || FALLBACK_IMAGE}
                    alt={hotel.title}
                    className="map-popup-img"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                  <h3 className="map-popup-title">{hotel.title}</h3>
                  <p className="map-popup-price">{formatINR(hotel.price)} / night</p>
                  <Link to={`/hotels/${hotel.id}`} className="btn btn-primary btn-sm map-popup-link">
                    <Eye size={13} aria-hidden="true" />
                    <span>View Details</span>
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}

          {userPosition && (
            <Marker position={[userPosition.lat, userPosition.lng]} icon={userLocationIcon}>
              <Popup>
                <div className="map-user-popup">
                  <strong>Your Current Location</strong>
                  <span>
                    {userPosition.lat.toFixed(4)}, {userPosition.lng.toFixed(4)}
                  </span>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </section>
  );
}
