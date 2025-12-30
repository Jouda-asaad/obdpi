// Dashboard Types

export interface Sensor {
    id?: number;
    index: number;
    type: 'gauge' | 'gauge-full' | 'gauge-semi' | 'curve' | 'numeric';
    command: string;
    min?: number;
    max?: number;
    colspan?: number;  // 1-12 grid columns (xs), defaults vary by type
    rowspan?: number;  // 1-3 rows, defaults vary by type
}
