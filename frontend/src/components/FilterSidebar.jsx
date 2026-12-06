import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import {
  setFilterField,
  setMultipleFilters,
  toggleArrayFilter,
  clearPriceFilter,
  clearAllFilters,
} from '../features/hotels/hotelsSlice';
import { NEARBY_LOCATIONS } from '../utils/validation';
import { formatINR } from '../utils/formatCurrency';
import './FilterSidebar.css';

const MAX_PRICE_SLIDER = 20000;

export default function FilterSidebar() {
  const dispatch = useDispatch();
  const filters = useSelector((state) => state.hotels.filters);

  const [minInput, setMinInput] = useState(filters.minPrice);
  const [maxInput, setMaxInput] = useState(filters.maxPrice);

  useEffect(() => {
    setMinInput(filters.minPrice);
    setMaxInput(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  const handleApplyPrice = (e) => {
    e.preventDefault();
    dispatch(
      setMultipleFilters({
        minPrice: minInput === '' ? '' : Math.max(0, Number(minInput)),
        maxPrice: maxInput === '' ? '' : Math.max(0, Number(maxInput)),
      })
    );
  };

  const handleClearPrice = () => {
    setMinInput('');
    setMaxInput('');
    dispatch(clearPriceFilter());
  };

  const sliderValue = maxInput !== '' && !Number.isNaN(Number(maxInput))
    ? Math.min(MAX_PRICE_SLIDER, Math.max(500, Number(maxInput)))
    : MAX_PRICE_SLIDER;

  return (
    <aside className="filter-sidebar" aria-label="Hotel Filters">
      <div className="filter-sidebar-header">
        <div className="filter-sidebar-title-row">
          <SlidersHorizontal size={17} aria-hidden="true" />
          <h2>Filters</h2>
        </div>
        <button
          type="button"
          className="filter-clear-all-btn"
          onClick={() => dispatch(clearAllFilters())}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Price Range */}
      <section className="filter-group" aria-labelledby="filter-price-heading">
        <h3 id="filter-price-heading" className="filter-group-title">
          Price Range (₹)
        </h3>
        <form className="price-filter-form" onSubmit={handleApplyPrice}>
          <div className="price-slider-row">
            <label htmlFor="price-range-slider" className="visually-hidden">
              Maximum price per night slider
            </label>
            <input
              id="price-range-slider"
              type="range"
              min="500"
              max={MAX_PRICE_SLIDER}
              step="250"
              value={sliderValue}
              onChange={(e) => setMaxInput(e.target.value)}
              className="price-slider"
            />
            <div className="price-slider-labels">
              <span>{formatINR(500)}</span>
              <span>Up to {formatINR(sliderValue)}</span>
            </div>
          </div>

          <div className="price-inputs-grid">
            <div className="price-input-box">
              <label htmlFor="filter-min-price">Min (₹)</label>
              <input
                id="filter-min-price"
                type="number"
                min="0"
                placeholder="0"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
              />
            </div>
            <div className="price-input-box">
              <label htmlFor="filter-max-price">Max (₹)</label>
              <input
                id="filter-max-price"
                type="number"
                min="0"
                placeholder="20000"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
              />
            </div>
          </div>

          <div className="price-action-row">
            <button type="submit" className="btn btn-primary btn-sm">
              Apply
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleClearPrice}>
              Clear
            </button>
          </div>
        </form>
      </section>

      {/* Price Sorting */}
      <section className="filter-group" aria-labelledby="filter-sort-heading">
        <h3 id="filter-sort-heading" className="filter-group-title">
          Sort by Price
        </h3>
        <div className="filter-radio-list">
          <label className="filter-option">
            <input
              type="radio"
              name="sidebar-sort"
              checked={filters.sort === ''}
              onChange={() => dispatch(setFilterField({ field: 'sort', value: '' }))}
            />
            <span>Recommended</span>
          </label>
          <label className="filter-option">
            <input
              type="radio"
              name="sidebar-sort"
              checked={filters.sort === 'price_asc'}
              onChange={() => dispatch(setFilterField({ field: 'sort', value: 'price_asc' }))}
            />
            <span>Price: Low to High</span>
          </label>
          <label className="filter-option">
            <input
              type="radio"
              name="sidebar-sort"
              checked={filters.sort === 'price_desc'}
              onChange={() => dispatch(setFilterField({ field: 'sort', value: 'price_desc' }))}
            />
            <span>Price: High to Low</span>
          </label>
        </div>
      </section>

      {/* Nearby Location */}
      <fieldset className="filter-group filter-fieldset filter-group--last">
        <legend className="filter-group-title">Nearby Location</legend>
        <div className="filter-checkbox-list">
          {NEARBY_LOCATIONS.map((place) => (
            <label key={place} className="filter-option">
              <input
                type="checkbox"
                checked={filters.nearby.includes(place)}
                onChange={() => dispatch(toggleArrayFilter({ field: 'nearby', value: place }))}
              />
              <span>{place}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
