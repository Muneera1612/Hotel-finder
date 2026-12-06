import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import HotelForm from '../components/HotelForm';
import {
  fetchHotelById,
  updateHotel,
  clearSelectedHotel,
  addToast,
} from '../features/hotels/hotelsSlice';

export default function EditHotelPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedHotel, detailLoading, submitting, error } = useSelector(
    (state) => state.hotels
  );
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleUpdate = async (formData) => {
    setServerErrors({});
    try {
      const updated = await dispatch(updateHotel({ id, formData })).unwrap();
      dispatch(
        addToast({
          type: 'success',
          message: `"${updated.title}" has been updated.`,
        })
      );
      navigate('/hotels');
    } catch (err) {
      setServerErrors(err?.errors || {});
      dispatch(
        addToast({
          type: 'error',
          message: err?.message || 'Unable to update hotel.',
        })
      );
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {selectedHotel ? `Edit ${selectedHotel.title} — Hotel Finder` : 'Edit Hotel — Hotel Finder'}
        </title>
        <meta
          name="description"
          content="Update hotel listing details, images, pricing, and map coordinates."
        />
      </Helmet>

      <div className="container" style={{ paddingBlock: '1.75rem 2.5rem' }}>
        <div style={{ maxWidth: 920, marginInline: 'auto', marginBottom: '1rem' }}>
          <Link to="/hotels" className="btn btn-outline btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Explore Hotels</span>
          </Link>
        </div>

        {detailLoading ? (
          <div className="hotel-form-card" style={{ textAlign: 'center', paddingBlock: '3.5rem' }}>
            <p>Loading hotel details...</p>
          </div>
        ) : error || !selectedHotel ? (
          <div className="hotel-form-card" style={{ textAlign: 'center', paddingBlock: '3rem' }}>
            <h1>Hotel Not Found</h1>
            <p style={{ color: '#64748B' }}>{error || 'We could not locate that hotel record.'}</p>
            <div>
              <Link to="/hotels" className="btn btn-primary">
                Return to Listings
              </Link>
            </div>
          </div>
        ) : (
          <HotelForm
            mode="edit"
            initialValues={selectedHotel}
            submitting={submitting}
            serverErrors={serverErrors}
            onSubmit={handleUpdate}
          />
        )}
      </div>
    </>
  );
}
