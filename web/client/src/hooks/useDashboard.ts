import { useCrud } from './useCrud';
import type { Sensor } from '../types';

/**
 * Hook for dashboard CRUD operations
 * Wraps useCrud for the 'sensor' entity
 */
export function useDashboard() {
    const crud = useCrud<Sensor>('sensor');

    const updateDashboard = (sensors: Sensor[]) => {
        sensors.forEach(sensor => {
            if (sensor.id) {
                crud.update(sensor);
            }
        });
    };

    return {
        ...crud,
        dashboard: crud.data,
        updateDashboard,
    };
}
