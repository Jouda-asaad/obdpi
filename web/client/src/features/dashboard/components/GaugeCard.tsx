import { Card, CardContent, Typography, Box } from '@mui/material';
import { useOBD } from '../../../contexts/SocketContext';
import type { Sensor } from '../../../types';
import { normalizeUnit, getShortName } from '../../../utils/units';

interface GaugeCardProps {
    sensor: Sensor;
    onClick?: () => void;
}

function Gauge({ value, min = 0, max = 100, type = 'full' }: { value: number; min?: number; max?: number; type?: string }) {
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

    const isSemi = type === 'gauge-semi' || type === 'semi';
    const startAngle = isSemi ? -180 : -225;
    const endAngle = isSemi ? 0 : 45;
    const totalAngle = endAngle - startAngle;

    const radius = 40;
    const strokeWidth = 8;
    const size = 100;
    const center = size / 2;

    const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
        const angleRad = (angle * Math.PI) / 180;
        return {
            x: cx + r * Math.cos(angleRad),
            y: cy + r * Math.sin(angleRad),
        };
    };
    const describeArc = (cx: number, cy: number, r: number, start: number, end: number) => {
        const startPoint = polarToCartesian(cx, cy, r, start);
        const endPoint = polarToCartesian(cx, cy, r, end);
        const largeArcFlag = Math.abs(end - start) > 180 ? 1 : 0;
        return `M ${startPoint.x} ${startPoint.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${endPoint.x} ${endPoint.y}`;
    };

    const valueAngle = startAngle + (percentage / 100) * totalAngle;
    const bgPath = describeArc(center, center, radius, startAngle, endAngle);
    const valuePath = describeArc(center, center, radius, startAngle, valueAngle);

    const getColor = (pct: number) => {
        if (pct < 30) return '#4caf50';
        if (pct < 70) return '#ff9800';
        return '#f44336';
    };

    // For semi gauge, adjust viewBox to show the arc properly with text below
    const viewBoxHeight = isSemi ? 70 : size;
    const textY = isSemi ? center + 15 : center + 5;

    return (
        <svg
            viewBox={`0 0 ${size} ${viewBoxHeight}`}
            style={{
                width: '100%',
                height: '100%',
                maxWidth: 150,
                maxHeight: isSemi ? 100 : 150,
            }}
        >
            <path d={bgPath} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={strokeWidth} strokeLinecap="round" />
            <path d={valuePath} fill="none" stroke={getColor(percentage)} strokeWidth={strokeWidth} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.3s ease' }} />
            <text x={center} y={textY} textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="bold">
                {value.toFixed(0)}
            </text>
        </svg>
    );
}

export function GaugeCard({ sensor, onClick }: GaugeCardProps) {
    const { watchingData } = useOBD();
    const response = watchingData[sensor.command];

    const rawValue = typeof response?.value === 'number' ? response.value : 0;
    const rawUnit = response?.unit ?? '';
    const rawName = response?.command?.desc ?? sensor.command;
    const min = sensor.min ?? 0;
    const max = sensor.max ?? 100;

    // Standardize units
    const unit = normalizeUnit(rawUnit);
    const name = getShortName(rawName);

    return (
        <Card
            onClick={onClick}
            sx={{
                cursor: onClick ? 'pointer' : 'default',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: 'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%)',
                border: '1px solid rgba(255, 152, 0, 0.2)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': onClick ? {
                    transform: 'scale(1.02)',
                    boxShadow: '0 8px 25px rgba(255, 152, 0, 0.3)',
                } : {},
            }}
        >
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 2, overflow: 'hidden' }}>
                <Typography
                    variant="caption"
                    color="text.secondary"
                    title={rawName}
                    sx={{
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        mb: 1,
                        flexShrink: 0,
                        textAlign: 'center',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {name}
                </Typography>
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    maxWidth: '100%',
                    maxHeight: '100%',
                    overflow: 'hidden',
                }}>
                    <Gauge value={rawValue} min={min} max={max} type={sensor.type} />
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                    {unit}
                </Typography>
            </CardContent>
        </Card>
    );
}
