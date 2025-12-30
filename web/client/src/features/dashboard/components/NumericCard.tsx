import { Card, CardContent, Typography, Box } from '@mui/material';
import { useOBD } from '../../../contexts/SocketContext';
import type { Sensor } from '../../../types';
import { normalizeUnit, formatValue, getShortName } from '../../../utils/units';

interface NumericCardProps {
    sensor: Sensor;
    onClick?: () => void;
}

export function NumericCard({ sensor, onClick }: NumericCardProps) {
    const { watchingData } = useOBD();
    const response = watchingData[sensor.command];

    const rawValue = response?.value ?? '--';
    const rawUnit = response?.unit ?? '';
    const rawName = response?.command?.desc ?? sensor.command;

    // Standardize units and format values
    const unit = normalizeUnit(rawUnit);
    const value = typeof rawValue === 'number' ? formatValue(rawValue, rawUnit) : rawValue;
    const name = getShortName(rawName);

    return (
        <Card
            onClick={onClick}
            sx={{
                cursor: onClick ? 'pointer' : 'default',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: 'linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, rgba(33, 150, 243, 0.05) 100%)',
                border: '1px solid rgba(33, 150, 243, 0.2)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': onClick ? {
                    transform: 'scale(1.02)',
                    boxShadow: '0 8px 25px rgba(33, 150, 243, 0.3)',
                } : {},
            }}
        >
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', p: 1.5 }}>
                <Typography
                    variant="caption"
                    color="text.secondary"
                    title={rawName}
                    sx={{
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        mb: 0.5,
                        maxHeight: '2.4em',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        textAlign: 'center',
                        width: '100%',
                        fontSize: '0.65rem',
                        lineHeight: 1.2,
                        flexShrink: 0,
                    }}
                >
                    {name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, flexShrink: 0 }}>
                    <Typography variant="h4" fontWeight="bold" color="primary.main">
                        {value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {unit}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
}
