import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVehicles, fetchVehicleImages } from '../redux/vehiclesSlice';

// Hook de compatibilidad: expone vehicles, loading, error y getVehicleById
export const useVehicles = () => {
  const dispatch = useDispatch();
  const { items: vehicles = [], loading = false, error = null, fetched = false } = useSelector(state => state.vehicles || {});

  useEffect(() => {
    if (!loading && !fetched) {
      dispatch(fetchVehicles()).then((action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const ids = action.payload.map(v => v.idVehiculo || v.id);
          if (ids.length > 0) {
            dispatch(fetchVehicleImages(ids));
          }
        }
      });
    }
  }, [dispatch, loading, fetched]);

  const getVehicleById = (id) => {
    if (!vehicles) return null;
    const n = Number(id);
    return vehicles.find(v => v.id === n || v.idVehiculo === n || String(v.id) === String(id));
  };

  return { vehicles, loading, error, getVehicleById };
};

export const VehiclesProvider = ({ children }) => {
  return <>{children}</>;
};