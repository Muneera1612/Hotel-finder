import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

const WISHLIST_STORAGE_KEY = 'hotel_finder_wishlist';

function loadWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishlist(ids) {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

function buildFilterParams(filters) {
  const params = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.location?.trim()) params.location = filters.location.trim();
  if (filters.minPrice !== '' && filters.minPrice !== null) params.minPrice = filters.minPrice;
  if (filters.maxPrice !== '' && filters.maxPrice !== null) params.maxPrice = filters.maxPrice;
  if (filters.sort) params.sort = filters.sort;
  if (filters.nearby?.length) params.nearby = filters.nearby.join(',');
  if (filters.propertyTypes?.length) params.propertyType = filters.propertyTypes.join(',');
  if (filters.starRatings?.length) params.starRating = filters.starRatings.join(',');
  if (filters.amenities?.length) params.amenities = filters.amenities.join(',');
  return params;
}

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { filters, pagination } = getState().hotels;
      const baseParams = buildFilterParams(filters);
      const offset = (pagination.page - 1) * pagination.limit;

      const [pagedRes, mapRes] = await Promise.all([
        axiosClient.get('/hotels', {
          params: { ...baseParams, limit: pagination.limit, offset },
        }),
        axiosClient.get('/hotels', {
          params: { ...baseParams, limit: 'all', offset: 0 },
        }),
      ]);

      return {
        items: pagedRes.data.hotels,
        total: pagedRes.data.total,
        mapHotels: mapRes.data.hotels,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load hotels.');
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(`/hotels/${id}`);
      return res.data.hotel;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Hotel not found.');
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post('/hotels', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.hotel;
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Failed to add hotel.',
        errors: err.response?.data?.errors || {},
      });
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.put(`/hotels/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.hotel;
    } catch (err) {
      return rejectWithValue({
        message: err.response?.data?.message || 'Failed to update hotel.',
        errors: err.response?.data?.errors || {},
      });
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id, { rejectWithValue }) => {
    try {
      const res = await axiosClient.delete(`/hotels/${id}`);
      return res.data.deletedId || id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete hotel.');
    }
  }
);

const initialFilters = {
  search: '',
  location: '',
  minPrice: '',
  maxPrice: '',
  sort: '',
  nearby: [],
  propertyTypes: [],
  starRatings: [],
  amenities: [],
};

const hotelsSlice = createSlice({
  name: 'hotels',
  initialState: {
    items: [],
    mapHotels: [],
    total: 0,
    selectedHotel: null,
    highlightedHotelId: null,
    wishlist: loadWishlist(),
    filters: initialFilters,
    pagination: {
      page: 1,
      limit: 5,
    },
    loading: false,
    detailLoading: false,
    submitting: false,
    error: null,
    toasts: [],
  },
  reducers: {
    setFilterField(state, action) {
      const { field, value } = action.payload;
      state.filters[field] = value;
      state.pagination.page = 1;
    },
    setMultipleFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1;
    },
    toggleArrayFilter(state, action) {
      const { field, value } = action.payload;
      const current = state.filters[field] || [];
      if (current.includes(value)) {
        state.filters[field] = current.filter((item) => item !== value);
      } else {
        state.filters[field] = [...current, value];
      }
      state.pagination.page = 1;
    },
    clearPriceFilter(state) {
      state.filters.minPrice = '';
      state.filters.maxPrice = '';
      state.pagination.page = 1;
    },
    clearAllFilters(state) {
      state.filters = { ...initialFilters };
      state.pagination.page = 1;
    },
    setPage(state, action) {
      state.pagination.page = Math.max(1, action.payload);
    },
    setHighlightedHotelId(state, action) {
      state.highlightedHotelId = action.payload;
    },
    toggleWishlist(state, action) {
      const id = action.payload;
      if (state.wishlist.includes(id)) {
        state.wishlist = state.wishlist.filter((item) => item !== id);
      } else {
        state.wishlist = [...state.wishlist, id];
      }
      saveWishlist(state.wishlist);
    },
    addToast(state, action) {
      const { id, type = 'success', message } = action.payload;
      state.toasts.push({
        id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        message,
      });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    clearSelectedHotel(state) {
      state.selectedHotel = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.mapHotels = action.payload.mapHotels;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to load hotels.';
      })
      .addCase(fetchHotelById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload || 'Hotel not found.';
      })
      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.submitting = false;
        const created = action.payload;
        state.items = [created, ...state.items].slice(0, state.pagination.limit);
        state.mapHotels = [created, ...state.mapHotels];
        state.total += 1;
        state.pagination.page = 1;
      })
      .addCase(createHotel.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload;
        state.items = state.items.map((h) => (h.id === updated.id ? updated : h));
        state.mapHotels = state.mapHotels.map((h) => (h.id === updated.id ? updated : h));
        if (state.selectedHotel?.id === updated.id) {
          state.selectedHotel = updated;
        }
      })
      .addCase(updateHotel.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.items = state.items.filter((h) => h.id !== deletedId);
        state.mapHotels = state.mapHotels.filter((h) => h.id !== deletedId);
        state.wishlist = state.wishlist.filter((id) => id !== deletedId);
        saveWishlist(state.wishlist);
        state.total = Math.max(0, state.total - 1);
        if (state.selectedHotel?.id === deletedId) {
          state.selectedHotel = null;
        }
        const totalPages = Math.max(1, Math.ceil(state.total / state.pagination.limit));
        if (state.pagination.page > totalPages) {
          state.pagination.page = totalPages;
        }
      });
  },
});

export const {
  setFilterField,
  setMultipleFilters,
  toggleArrayFilter,
  clearPriceFilter,
  clearAllFilters,
  setPage,
  setHighlightedHotelId,
  toggleWishlist,
  addToast,
  removeToast,
  clearSelectedHotel,
} = hotelsSlice.actions;

export default hotelsSlice.reducer;
