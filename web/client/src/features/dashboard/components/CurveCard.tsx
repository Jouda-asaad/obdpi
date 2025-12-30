import { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { useOBD } from '../../../contexts/SocketContext';
import type { Sensor } from '../../../types';
import { normalizeUnit, formatValue, getShortName } from '../../../utils/units';

interface CurveCardProps {
    sensor: Sensor;
    onClick?: () => void;
}

interface DataPoint {
    time: number;
    value: number;
}

const MAX_DATA_POINTS = 50;

export function CurveCard({ sensor, onClick }: CurveCardProps) {
    const { watchingData } = useOBD();
    const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);

    const response = watchingData[sensor.command];
    const rawValue = response?.value;
    const rawUnit = response?.unit ?? '';
    const rawName = response?.command?.desc ?? sensor.command;

    // Standardize units
    const unit = normalizeUnit(rawUnit);
    const name = getShortName(rawName);

    useEffect(() => {
        if (typeof rawValue === 'number') {
            setDataPoints(prev => {
                const newPoints = [...prev, { time: Date.now(), value: rawValue }];
                return newPoints.slice(-MAX_DATA_POINTS);
            });
        }
    }, [rawValue, response?.time]);

    const currentValue = typeof rawValue === 'number' ? formatValue(rawValue, rawUnit) : '--';

    return (
        <Card
            onClick={onClick}
            sx={{
                cursor: onClick ? 'pointer' : 'default',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)',
                border: '1px solid rgba(76, 175, 80, 0.2)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': onClick ? {
                    transform: 'scale(1.02)',
                    boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)',
                } : {},
            }}
        >
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        title={rawName}
                        sx={{ textTransform: 'uppercase', letterSpacing: 1 }}
                    >
                        {name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                        <Typography variant="h5" fontWeight="bold" color="success.main">
                            {currentValue}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {unit}
                        </Typography>
                    </Box>
                </Box>
                <Box sx={{ flex: 1, minHeight: 80 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={dataPoints}>
                            <YAxis domain={['dataMin - 5', 'dataMax + 5']} hide />
                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#4caf50"
                                strokeWidth={2}
                                dot={false}
                                isAnimationActive={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </Box>
            </CardContent>
        </Card>
    );
}
