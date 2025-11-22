import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:4002/vehicles';


export const fetchVehicles = createAsyncThunk(
  'vehicles/fetchVehicles',
  async () => {
      const { data } = await axios.get(API_URL);
      console.log('🚀 fetchVehicles fulfilled, count:', Array.isArray(data) ? data.length : 0);

      const normalized = Array.isArray(data)
        ? data.map(v => ({ ...v, id: v.idVehiculo ?? v.id ?? v.idVehicle }))
        : data;

      return normalized;
  },
);


export const fetchVehicleImages = createAsyncThunk(
  'vehicles/fetchVehicleImages',
  async (vehicleIds) => {
    const requests = vehicleIds.map(id =>
      axios.get(`http://localhost:4002/vehicles/${id}/image`, {
        responseType: 'text'
      })
        .then(({ data }) => ({
          id,
          imageUrl: data ? `data:image/jpeg;base64,${data}` : null
        }))
        .catch(error => {
          console.error(`Error fetching image for vehicle ${id}:`, error);
          return { id, imageUrl: null };
        })
    );

    const results = await axios.all(requests);
    console.log(results)
    return results;
  }
);


const vehiclesSlice = createSlice({
  name: 'vehicles',
  initialState: { items: [], loading: false, error: null, fetched: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.fetched = true;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Unknown error';
      })
      .addCase(fetchVehicleImages.fulfilled, (state, action) => {
        action.payload.forEach(({ id, imageUrl }) => {
          const vehicle = state.items.find(v => v.idVehiculo === id || v.id === id);
          if (vehicle) {
            vehicle.imageUrl = imageUrl;
          }
        });
      })
      .addCase(fetchVehicleImages.rejected, (state, action) => {
        console.error('Error fetching vehicle images:', action.error?.message);
      });
  }
});

export default vehiclesSlice.reducer;