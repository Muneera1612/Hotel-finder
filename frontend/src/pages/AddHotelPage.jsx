import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import HotelForm from '../components/HotelForm';
import { createHotel, addToast } from '../features/hotels/hotelsSlice';

export default function AddHotelPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const submitting = useSelector((state) => state.hotels.submitting);
  const [serverErrors, setServerErrors] = useState({});

  const handleCreate = async (formData) => {
    setServerErrors({});
    try {
      const created = await dispatch(createHotel(formData)).unwrap();
      dispatch(
        addToast({
          type: 'success',
          message: `"${created.title}" was added to Hotel Finder.`,
        })
      );
      navigate('/hotels');
    } catch (err) {
      setServerErrors(err?.errors || {});
      dispatch(
        addToast({
          type: 'error',
          message: err?.message || 'Unable to save hotel. Please check the highlighted fields.',
        })
      );
    }
  };

  return (
    <>
      <Helmet>
        <title>Add Hotel — Hotel Finder</title>
        <meta
          name="description"
          content="Publish a new hotel listing with photographs, coordinates, amenities, and INR pricing on Hotel Finder."
        />
      </Helmet>

      <div className="container" style={{ paddingBlock: '1.75rem 2.5rem' }}>
        <div style={{ maxWidth: 920, marginInline: 'auto', marginBottom: '1rem' }}>
          <Link to="/hotels" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Explore Hotels</span>
          </Link>
        </div>

        <HotelForm
          mode="add"
          submitting={submitting}
          serverErrors={serverErrors}
          onSubmit={handleCreate}
        />
      </div>
    </>
  );
}
