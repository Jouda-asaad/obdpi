import { useEffect, useState } from 'react';
import {
    Container,
    Typography,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    IconButton,
} from '@mui/material';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import { useOBD } from '../../contexts/SocketContext';
import type { OBDCommand } from '../../types';

interface DataPoint {
    time: number;
    value: number;
    label: string;
}

const MAX_DATA_POINTS = 100;

export function RealtimeCurves() {
    const { isConnected, watchingData, watch, unwatch, getAllCommands } = useOBD();
    const [commands, setCommands] = useState<OBDCommand[]>([]);
    const [selectedCmd, setSelectedCmd] = useState<string>('RPM');
    const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        getAllCommands().then((modes) => {
            const allCommands = modes.flat().filter(Boolean);
            setCommands(allCommands);
        });
    }, [getAllCommands]);

    useEffect(() => {
        if (selectedCmd) {
            watch([selectedCmd]);
            return () => unwatch([selectedCmd]);
        }
    }, [selectedCmd, watch, unwatch]);

    const response = watchingData[selectedCmd];
    useEffect(() => {
        if (response && typeof response.value === 'number') {
            setDataPoints(prev => {
                const newPoints = [
                    ...prev,
                    {
                        time: Date.now(),
                        value: response.value as number,
                        label: new Date().toLocaleTimeString(),
                    },
                ];
                return newPoints.slice(-MAX_DATA_POINTS);
            });
        }
    }, [response?.time]);

    useEffect(() => {
        setDataPoints([]);
    }, [selectedCmd]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const unit = response?.unit ?? '';
    const currentValue = typeof response?.value === 'number' ? response.value.toFixed(1) : '--';

    return (
        <Container maxWidth="lg" sx={{ py: 2, height: isFullscreen ? '100vh' : 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="h5" fontWeight="bold">
                        Realtime Curves
                    </Typography>
                    <Chip
                        label={isConnected ? 'Connected' : 'Disconnected'}
                        color={isConnected ? 'success' : 'default'}
                        size="small"
                    />
                </Box>
                <IconButton onClick={toggleFullscreen}>
                    {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </IconButton>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <FormControl sx={{ minWidth: 200 }}>
                    <InputLabel>Command</InputLabel>
                    <Select
                        value={selectedCmd}
                        label="Command"
                        onChange={(e) => setSelectedCmd(e.target.value)}
                    >
                        {commands.map((cmd) => (
                            <MenuItem key={cmd.name} value={cmd.name}>
                                {cmd.name} - {cmd.desc}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                    <Typography variant="h3" fontWeight="bold" color="primary.main">
                        {currentValue}
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        {unit}
                    </Typography>
                </Box>
            </Box>

            <Box sx={{ height: isFullscreen ? 'calc(100vh - 200px)' : 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dataPoints}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                        <YAxis domain={['auto', 'auto']} />
                        <Tooltip />
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#2196f3"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </Box>
        </Container>
    );
}
