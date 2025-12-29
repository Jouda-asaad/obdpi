// Maintenance Types

export interface MaintenanceRecord {
    id?: number;
    date: string;
    description: string;
    mileage?: number;
    cost?: number;
    notes?: string;
}
