import { useEffect, useState, useCallback } from 'react';
import {
    Container,
    Typography,
    Box,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    ListItemSecondaryAction,
    Switch,
    Divider,
    Paper,
    Chip,
    Button,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    IconButton,
    Tooltip,
} from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SpeedIcon from '@mui/icons-material/Speed';
import CableIcon from '@mui/icons-material/Cable';
import InfoIcon from '@mui/icons-material/Info';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTheme } from '../../contexts/ThemeContext';
import { useOBD } from '../../contexts/SocketContext';

const COMMON_BAUDRATES = [9600, 19200, 38400, 57600, 115200, 230400, 460800, 500000];

// localStorage keys
const STORAGE_KEYS = {
    customPort: 'obd_customPort',
    selectedPort: 'obd_selectedPort',
    selectedBaudrate: 'obd_selectedBaudrate',
    supportedOnly: 'supportedOnly',
};

export function Settings() {
    const { isDark, toggleTheme } = useTheme();
    const { isConnected, status, connect, disconnect, getPortName, getProtocolName, getAvailablePorts } = useOBD();

    const [connecting, setConnecting] = useState(false);
    const [portName, setPortName] = useState<string>('--');
    const [protocolName, setProtocolName] = useState<string>('--');
    const [supportedOnly, setSupportedOnly] = useState(() => localStorage.getItem(STORAGE_KEYS.supportedOnly) === 'true');

    // Connection settings - initialize from localStorage
    const [availablePorts, setAvailablePorts] = useState<string[]>([]);
    const [selectedPort, setSelectedPort] = useState<string>(() => localStorage.getItem(STORAGE_KEYS.selectedPort) || '');
    const [selectedBaudrate, setSelectedBaudrate] = useState<number | ''>(() => {
        const saved = localStorage.getItem(STORAGE_KEYS.selectedBaudrate);
        return saved ? parseInt(saved, 10) : '';
    });
    const [customPort, setCustomPort] = useState<string>(() => localStorage.getItem(STORAGE_KEYS.customPort) || '');
    const [loadingPorts, setLoadingPorts] = useState(false);

    // Fetch connection details when connected
    useEffect(() => {
        if (isConnected) {
            getPortName().then(setPortName);
            getProtocolName().then(setProtocolName);
        } else {
            setPortName('--');
            setProtocolName('--');
        }
    }, [isConnected, getPortName, getProtocolName]);

    // Load available ports function
    const loadPorts = useCallback(async () => {
        setLoadingPorts(true);
        try {
            const ports = await Promise.race([
                getAvailablePorts(),
                new Promise<string[]>((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
            ]);
            setAvailablePorts(ports || []);
        } catch (err) {
            console.warn('Failed to load ports:', err);
            setAvailablePorts([]);
        } finally {
            setLoadingPorts(false);
        }
    }, [getAvailablePorts]);

    // Load ports on mount if not connected
    useEffect(() => {
        if (!isConnected) {
            loadPorts();
        }
    }, [isConnected, loadPorts]);

    // Save custom port to localStorage
    const handleCustomPortChange = (value: string) => {
        setCustomPort(value);
        localStorage.setItem(STORAGE_KEYS.customPort, value);
        if (value) {
            setSelectedPort('');
            localStorage.setItem(STORAGE_KEYS.selectedPort, '');
        }
    };

    // Save selected port to localStorage
    const handleSelectedPortChange = (value: string) => {
        setSelectedPort(value);
        localStorage.setItem(STORAGE_KEYS.selectedPort, value);
        if (value) {
            setCustomPort('');
            localStorage.setItem(STORAGE_KEYS.customPort, '');
        }
    };

    // Save baudrate to localStorage
    const handleBaudrateChange = (value: number | '') => {
        setSelectedBaudrate(value);
        localStorage.setItem(STORAGE_KEYS.selectedBaudrate, value.toString());
    };

    const handleConnect = async () => {
        setConnecting(true);
        try {
            const port = customPort || selectedPort || undefined;
            const baudrate = selectedBaudrate || undefined;
            const result = await connect(port, baudrate);
            if (result) {
                // Connection successful - status will update via socket events
                console.log('Connected successfully');
            }
        } catch (err) {
            console.error('Connection failed:', err);
        } finally {
            setConnecting(false);
        }
    };

    const handleSupportedOnlyChange = (checked: boolean) => {
        setSupportedOnly(checked);
        localStorage.setItem(STORAGE_KEYS.supportedOnly, String(checked));
    };

    return (
        <Container maxWidth="md" sx={{ py: 2 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
                Settings
            </Typography>

            <Paper sx={{ mb: 3, borderRadius: 2 }}>
                <Box sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                                OBD Connection
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {status}
                            </Typography>
                        </Box>
                        <Chip
                            label={isConnected ? 'Connected' : 'Disconnected'}
                            color={isConnected ? 'success' : 'default'}
                        />
                    </Box>

                    {isConnected ? (
                        <>
                            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                                <Chip icon={<CableIcon />} label={`Port: ${portName}`} variant="outlined" />
                                <Chip icon={<InfoIcon />} label={`Protocol: ${protocolName}`} variant="outlined" />
                            </Box>
                            <Button variant="outlined" color="error" onClick={disconnect}>
                                Disconnect
                            </Button>
                        </>
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {/* Port Selection */}
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Port</InputLabel>
                                    <Select
                                        value={selectedPort}
                                        label="Port"
                                        onChange={(e) => handleSelectedPortChange(e.target.value)}
                                        disabled={loadingPorts}
                                    >
                                        <MenuItem value="">
                                            <em>Auto-detect</em>
                                        </MenuItem>
                                        {availablePorts.map((port) => (
                                            <MenuItem key={port} value={port}>
                                                {port}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <Tooltip title="Refresh available ports">
                                    <IconButton
                                        onClick={loadPorts}
                                        disabled={loadingPorts}
                                        color="primary"
                                    >
                                        {loadingPorts ? <CircularProgress size={24} /> : <RefreshIcon />}
                                    </IconButton>
                                </Tooltip>
                            </Box>

                            {/* Info about ports */}
                            {availablePorts.length === 0 && !loadingPorts && (
                                <Typography variant="caption" color="text.secondary">
                                    No serial ports detected. For TCP/socket connections (like ELM327-emulator), use the custom port field below.
                                </Typography>
                            )}

                            {/* Custom Port Input */}
                            <TextField
                                size="small"
                                label="Custom port/socket"
                                placeholder="e.g., socket://localhost:35000"
                                value={customPort}
                                onChange={(e) => handleCustomPortChange(e.target.value)}
                                fullWidth
                                helperText="For ELM327-emulator, use: socket://host.docker.internal:35000"
                            />

                            {/* Baudrate Selection */}
                            <FormControl fullWidth size="small">
                                <InputLabel>Baudrate</InputLabel>
                                <Select
                                    value={selectedBaudrate}
                                    label="Baudrate"
                                    onChange={(e) => handleBaudrateChange(e.target.value as number | '')}
                                >
                                    <MenuItem value="">
                                        <em>Auto-detect</em>
                                    </MenuItem>
                                    {COMMON_BAUDRATES.map((rate) => (
                                        <MenuItem key={rate} value={rate}>
                                            {rate.toLocaleString()}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <Button
                                variant="contained"
                                onClick={handleConnect}
                                disabled={connecting}
                                startIcon={connecting ? <CircularProgress size={16} /> : null}
                            >
                                {connecting ? 'Connecting...' : 'Connect'}
                            </Button>
                        </Box>
                    )}
                </Box>
            </Paper>

            <Paper sx={{ borderRadius: 2 }}>
                <List>
                    <ListItem>
                        <ListItemIcon>
                            <DarkModeIcon />
                        </ListItemIcon>
                        <ListItemText
                            primary="Dark Mode"
                            secondary="Toggle between light and dark theme"
                        />
                        <ListItemSecondaryAction>
                            <Switch checked={isDark} onChange={toggleTheme} />
                        </ListItemSecondaryAction>
                    </ListItem>

                    <Divider />

                    <ListItem>
                        <ListItemIcon>
                            <SpeedIcon />
                        </ListItemIcon>
                        <ListItemText
                            primary="Supported Commands Only"
                            secondary="Only show commands supported by your vehicle"
                        />
                        <ListItemSecondaryAction>
                            <Switch
                                checked={supportedOnly}
                                onChange={(e) => handleSupportedOnlyChange(e.target.checked)}
                            />
                        </ListItemSecondaryAction>
                    </ListItem>
                </List>
            </Paper>

            <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    OnBoardPi v2.0.0 (React)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    Vehicle diagnostics and monitoring
                </Typography>
            </Box>
        </Container>
    );
}
