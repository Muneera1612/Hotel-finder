import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Search, Menu, X, Heart, Map, PlusCircle, Home, Compass } from 'lucide-react';
import { setFilterField } from '../features/hotels/hotelsSlice';
import './Header.css';

function BrandLogo() {
  return (
    <svg
      className="brand-logo-svg"
      width="38"
      height="38"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 2C11.716 2 5 8.716 5 17C5 27.6 18.2 37.3 19.3 38.1C19.72 38.4 20.28 38.4 20.7 38.1C21.8 37.3 35 27.6 35 17C35 8.716 28.284 2 20 2Z"
        fill="#172554"
      />
      <rect x="13" y="13" width="14" height="10" rx="2" fill="#FFFFFF" />
      <path
        d="M16.5 13V11C16.5 10.17 17.17 9.5 18 9.5H22C22.83 9.5 23.5 10.17 23.5 11V13"
        stroke="#F97316"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="16" y="16" width="2.2" height="2.2" rx="0.5" fill="#F97316" />
      <rect x="21.8" y="16" width="2.2" height="2.2" rx="0.5" fill="#F97316" />
      <rect x="18.9" y="19" width="2.2" height="4" rx="0.4" fill="#172554" />
    </svg>
  );
}

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlistCount = useSelector((state) => state.hotels.wishlist.length);
  const currentSearch = useSelector((state) => state.hotels.filters.search);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState(currentSearch || '');
  const searchInputRef = useRef(null);

  useEffect(() => {
    setQuickQuery(currentSearch || '');
  }, [currentSearch]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (quickSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [quickSearchOpen]);

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setFilterField({ field: 'search', value: quickQuery }));
    if (location.pathname !== '/hotels' && location.pathname !== '/') {
      navigate('/hotels');
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link" aria-label="Hotel Finder Home">
          <BrandLogo />
          <div className="brand-text">
            <span className="brand-name">Hotel Finder</span>
            <span className="brand-tagline">Find Your Perfect Stay</span>
          </div>
        </Link>

        <nav className="desktop-nav" aria-label="Primary">
          <ul className="nav-list">
            <li>
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/hotels" className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                Explore Hotels
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/hotels/add"
                className={({ isActive }) => `nav-link nav-link-add ${isActive ? 'is-active' : ''}`}
              >
                <strong>Add Hotel</strong>
              </NavLink>
            </li>
            <li>
              <NavLink to="/map" className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
                Map View
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          {quickSearchOpen && (
            <form className="header-quick-search" onSubmit={handleQuickSearchSubmit} role="search">
              <label htmlFor="header-search-input" className="visually-hidden">
                Search hotels by name
              </label>
              <input
                ref={searchInputRef}
                id="header-search-input"
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search hotel..."
                className="header-search-input"
              />
              <button type="submit" className="header-search-submit">
                Go
              </button>
            </form>
          )}

          <button
            type="button"
            className="icon-btn"
            aria-label={quickSearchOpen ? 'Close quick search' : 'Open quick search'}
            aria-expanded={quickSearchOpen}
            onClick={() => setQuickSearchOpen((prev) => !prev)}
          >
            <Search size={19} aria-hidden="true" />
          </button>

          <Link
            to="/hotels"
            className="wishlist-badge-link"
            aria-label={`Saved hotels in wishlist: ${wishlistCount}`}
            title="Saved in Wishlist"
          >
            <Heart size={18} aria-hidden="true" />
            <span className="wishlist-count">{wishlistCount}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-nav-drawer" className="mobile-nav" aria-label="Mobile navigation">
          <ul className="mobile-nav-list">
            <li>
              <NavLink to="/" end className="mobile-nav-link">
                <Home size={18} aria-hidden="true" />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/hotels" className="mobile-nav-link">
                <Compass size={18} aria-hidden="true" />
                <span>Explore Hotels</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/hotels/add" className="mobile-nav-link mobile-nav-add">
                <PlusCircle size={18} aria-hidden="true" />
                <strong>Add Hotel</strong>
              </NavLink>
            </li>
            <li>
              <NavLink to="/map" className="mobile-nav-link">
                <Map size={18} aria-hidden="true" />
                <span>Map View</span>
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
