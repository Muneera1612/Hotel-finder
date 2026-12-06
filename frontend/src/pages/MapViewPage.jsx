import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, MapPin } from 'lucide-react';
import HotelMap from '../components/HotelMap';
import { fetchHotels, setHighlightedHotelId } from '../features/hotels/hotelsSlice';
import { formatINR } from '../utils/formatCurrency';
import './MapViewPage.css';

export default function MapViewPage() {
  const dispatch = useDispatch();
  const { mapHotels, highlightedHotelId, loading } = useSelector((state) => state.hotels);

  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch]);

  return (
    <>
      <Helmet>
        <title>Interactive Map View — Hotel Finder</title>
        <meta
          name="description"
          content="Explore all Hotel Finder properties across India on an interactive OpenStreetMap view with live geolocation."
        />
      </Helmet>

      <div className="container map-view-page">
        <div className="map-view-header">
          <div>
            <h1>Interactive Hotel Map</h1>
            <p>Click any property card or map marker to inspect rates and coordinates.</p>
          </div>
          <Link to="/hotels" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to List View</span>
          </Link>
        </div>

        <div className="map-view-split">
          <div className="map-view-sidebar" aria-label="Properties on map">
            {loading ? (
              <p style={{ padding: '1rem' }}>Loading properties...</p>
            ) : (
              mapHotels.map((hotel) => (
                <button
                  key={hotel.id}
                  type="button"
                  className={`map-side-item ${highlightedHotelId === hotel.id ? 'is-active' : ''}`}
                  onClick={() => dispatch(setHighlightedHotelId(hotel.id))}
                >
                  <div className="map-side-item-top">
                    <strong>{hotel.title}</strong>
                    <span className="map-side-price">{formatINR(hotel.price)}</span>
                  </div>
                  <span className="map-side-loc">
                    <MapPin size={12} aria-hidden="true" />
                    <span>{hotel.location}</span>
                  </span>
                  <Link
                    to={`/hotels/${hotel.id}`}
                    className="map-side-detail-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Details &rarr;
                  </Link>
                </button>
              ))
            )}
          </div>

          <div className="map-view-canvas-col">
            <HotelMap
              hotels={mapHotels}
              height="620px"
              title="All Matching Hotel Locations"
            />
          </div>
        </div>
      </div>
    </>
  );
}
