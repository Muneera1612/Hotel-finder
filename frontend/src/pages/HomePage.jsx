import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { SlidersHorizontal, PlusCircle, SearchX, Search, Map as MapIcon } from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import HotelCard from '../components/HotelCard';
import Pagination from '../components/Pagination';
import DeleteModal from '../components/DeleteModal';
import {
  fetchHotels,
  deleteHotel,
  setFilterField,
  clearAllFilters,
  setPage,
  addToast,
} from '../features/hotels/hotelsSlice';
import './HomePage.css';

const MAX_DISPLAY_HOTELS = 15;

export default function HomePage() {
  const dispatch = useDispatch();
  const { items, total, filters, pagination, loading, error } = useSelector(
    (state) => state.hotels
  );

  const [searchInput, setSearchInput] = useState(filters.search);
  const [hotelToDelete, setHotelToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    dispatch(fetchHotels());
  }, [dispatch, filters, pagination.page]);

  const handleInlineSearch = (e) => {
    e.preventDefault();
    dispatch(setFilterField({ field: 'search', value: searchInput }));
  };

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteHotel(hotelToDelete.id)).unwrap();
      dispatch(
        addToast({
          type: 'success',
          message: `"${hotelToDelete.title}" has been deleted.`,
        })
      );
      setHotelToDelete(null);
      dispatch(fetchHotels());
    } catch (errMsg) {
      dispatch(
        addToast({
          type: 'error',
          message: errMsg || 'Could not delete hotel.',
        })
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const cappedTotal = Math.min(total, MAX_DISPLAY_HOTELS);
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.minPrice !== '' ||
      filters.maxPrice !== '' ||
      filters.sort ||
      filters.nearby.length
  );

  return (
    <>
      <Helmet>
        <title>{`Hotel Finder — ${cappedTotal} Hotels`}</title>
        <meta
          name="description"
          content="Browse curated hotels across India in a vertical listing with price filters, INR pricing, and pagination."
        />
      </Helmet>

      <div className="home-banner-strip">
        <div className="container home-banner-inner">
          <div>
            <h1 className="home-banner-title">Explore Hotels</h1>
            <p className="home-banner-sub">Home &gt; Explore Hotels</p>
          </div>
          <div className="home-banner-actions">
            <Link to="/map" className="btn btn-outline btn-sm home-map-btn">
              <MapIcon size={15} aria-hidden="true" />
              <span>Map View</span>
            </Link>
            <Link to="/hotels/add" className="btn btn-secondary btn-sm">
              <PlusCircle size={15} aria-hidden="true" />
              <strong>Add Hotel</strong>
            </Link>
          </div>
        </div>
      </div>

      <div className="container home-listing-wrap">
        <search>
          <form className="home-search-bar" onSubmit={handleInlineSearch}>
            <div className="home-search-field">
              <label htmlFor="home-search-name" className="visually-hidden">
                Search by hotel name
              </label>
              <Search size={16} className="home-search-icon" aria-hidden="true" />
              <input
                id="home-search-name"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by hotel name or keyword..."
                className="home-search-input"
              />
            </div>

            <button type="submit" className="btn btn-primary home-search-btn">
              <Search size={15} aria-hidden="true" />
              <span>Search Hotels</span>
            </button>
          </form>
        </search>

        <div className="home-mobile-filter-toggle">
          <button
            type="button"
            className="btn btn-outline"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}</span>
          </button>
        </div>

        <div className="home-2col-grid">
          <div className={`home-sidebar-col ${mobileFiltersOpen ? 'is-mobile-open' : ''}`}>
            <FilterSidebar />
          </div>

          <section className="home-list-col" aria-labelledby="home-results-heading">
            <div className="home-list-toolbar">
              <div>
                <h2 id="home-results-heading">Discover Hotels in Your Destination</h2>
                <p className="home-count-text" role="status" aria-live="polite">
                  {cappedTotal} {cappedTotal === 1 ? 'hotel' : 'hotels'} found
                </p>
              </div>

              <div className="home-sort-wrap">
                <label htmlFor="home-sort-select" className="home-sort-label">
                  Sort:
                </label>
                <select
                  id="home-sort-select"
                  value={filters.sort}
                  onChange={(e) =>
                    dispatch(setFilterField({ field: 'sort', value: e.target.value }))
                  }
                  className="home-sort-select"
                >
                  <option value="">Recommended</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="home-error-banner" role="alert">
                <p>{error}</p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => dispatch(fetchHotels())}
                >
                  Retry
                </button>
              </div>
            )}

            {loading ? (
              <div className="home-vertical-list" aria-busy="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="home-card-skeleton" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="home-empty-card">
                <SearchX size={42} color="#64748B" aria-hidden="true" />
                <h3>No hotels match your current search</h3>
                <p>
                  Try broadening your price range, clearing filters, or searching another hotel name.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => dispatch(clearAllFilters())}
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="home-vertical-list">
                  {items.map((hotel, index) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      isLcpPriority={index === 0}
                      onDeleteClick={setHotelToDelete}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={pagination.page}
                  totalItems={cappedTotal}
                  itemsPerPage={pagination.limit}
                  onPageChange={(page) => {
                    dispatch(setPage(page));
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </section>
        </div>
      </div>

      <DeleteModal
        isOpen={Boolean(hotelToDelete)}
        hotelTitle={hotelToDelete?.title}
        isDeleting={isDeleting}
        onCancel={() => setHotelToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
