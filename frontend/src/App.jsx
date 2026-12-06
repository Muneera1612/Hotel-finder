import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';
import HomePage from './pages/HomePage';
import HotelsListingPage from './pages/HotelsListingPage';
import AddHotelPage from './pages/AddHotelPage';
import EditHotelPage from './pages/EditHotelPage';
import HotelDetailPage from './pages/HotelDetailPage';
import MapViewPage from './pages/MapViewPage';

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="app-shell">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="app-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/hotels" element={<HotelsListingPage />} />
              <Route path="/hotels/add" element={<AddHotelPage />} />
              <Route path="/hotels/:id" element={<HotelDetailPage />} />
              <Route path="/hotels/:id/edit" element={<EditHotelPage />} />
              <Route path="/map" element={<MapViewPage />} />
              <Route path="*" element={<Navigate to="/hotels" replace />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
