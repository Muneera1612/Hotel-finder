import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  SlidersHorizontal,
  PlusCircle,
  SearchX,
  ChevronRight,
  Search,
} from 'lucide-react';
import FilterSidebar from '../components/FilterSidebar';
import HotelCard from '../components/HotelCard';
import Pagination from '../components/Pagination';
import DeleteModal from '../components/DeleteModal';
import {
  fetchHotels,
  deleteHotel,
  setFilterField,
  setMultipleFilters,
  clearAllFilters,
  setPage,
  addToast,
} from '../features/hotels/hotelsSlice';
import './HotelsListingPage.css';

const MAX_DISPLAY_HOTELS = 15;

export default function HotelsListingPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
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
    const typeParam = searchParams.get('type');
    if (typeParam) {
      dispatch(setMultipleFilters({ propertyTypes: [typeParam] }));
    }
  }, [searchParams, dispatch]);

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
        <title>{`Explore Hotels (${cappedTotal}) — Hotel Finder`}</title>
        <meta
          name="description"
          content="Discover hotels in your destination. Filter by price in INR, nearby landmarks, and inspect hotel details and coordinates."
        />
      </Helmet>

      <div className="listing-page-banner">
        <div className="container listing-banner-inner">
          <div>
            <h1 className="listing-banner-title">Explore Hotels</h1>
            <nav aria-label="Breadcrumb" className="breadcrumb-nav breadcrumb-nav--light">
              <Link to="/">Home</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">Explore Hotels</span>
            </nav>
          </div>

          <Link to="/hotels/add" className="btn btn-secondary btn-sm">
            <PlusCircle size={15} aria-hidden="true" />
            <strong>Add Hotel</strong>
          </Link>
        </div>
      </div>

      <div className="container listing-workspace">
        <search>
          <form className="listing-inline-search" onSubmit={handleInlineSearch}>
            <div className="inline-search-field">
              <label htmlFor="listing-search-name" className="visually-hidden">
                Search by hotel name
              </label>
              <Search size={16} className="inline-search-icon" aria-hidden="true" />
              <input
                id="listing-search-name"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by hotel name or keyword..."
                className="inline-search-input"
              />
            </div>

            <button type="submit" className="btn btn-primary inline-search-btn">
              <Search size={15} aria-hidden="true" />
              <span>Search Hotels</span>
            </button>
          </form>
        </search>

        <div className="mobile-listing-controls">
          <button
            type="button"
            className="btn btn-outline"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
          </button>
        </div>

        <div className="listing-2col-grid">
          <div className={`listing-sidebar-col ${mobileFiltersOpen ? 'is-mobile-open' : ''}`}>
            <FilterSidebar />
          </div>

          <section className="listing-main-col" aria-labelledby="results-heading">
            <div className="listing-toolbar">
              <div className="listing-results-title">
                <h2 id="results-heading">Discover Hotels in Your Destination</h2>
                <p className="listing-count-text" role="status" aria-live="polite">
                  {cappedTotal} {cappedTotal === 1 ? 'hotel' : 'hotels'} found
                </p>
              </div>

              <div className="listing-sort-wrap">
                <label htmlFor="top-sort-select" className="sort-label">
                  Sort:
                </label>
                <select
                  id="top-sort-select"
                  value={filters.sort}
                  onChange={(e) =>
                    dispatch(setFilterField({ field: 'sort', value: e.target.value }))
                  }
                  className="sort-select"
                >
                  <option value="">Recommended</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="listing-error-banner" role="alert">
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
              <div className="listing-cards-stack" aria-busy="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="hotel-card-skeleton" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="empty-results-card">
                <SearchX size={42} className="empty-icon" aria-hidden="true" />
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
                <div className="listing-cards-stack">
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
                    window.scrollTo({ top: 120, behavior: 'smooth' });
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
