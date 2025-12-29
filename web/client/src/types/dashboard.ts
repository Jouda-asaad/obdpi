// Dashboard Types

export interface Sensor {
    id?: number;
    index: number;
    type: 'gauge' | 'gauge-full' | 'gauge-semi' | 'curve' | 'numeric';
    command: string;
    min?: number;
    max?: number;
}
