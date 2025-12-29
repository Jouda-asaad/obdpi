import { useEffect, useState } from 'react';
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
} from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SpeedIcon from '@mui/icons-material/Speed';
import CableIcon from '@mui/icons-material/Cable';
import InfoIcon from '@mui/icons-material/Info';
import { useTheme } from '../../contexts/ThemeContext';
import { useOBD } from '../../contexts/SocketContext';

export function Settings() {
    const { isDark, toggleTheme } = useTheme();
    const { isConnected, status, connect, disconnect, getPortName, getProtocolName } = useOBD();

    const [connecting, setConnecting] = useState(false);
    const [portName, setPortName] = useState<string>('--');
    const [protocolName, setProtocolName] = useState<string>('--');
    const [supportedOnly, setSupportedOnly] = useState(() => localStorage.getItem('supportedOnly') === 'true');

    useEffect(() => {
        if (isConnected) {
            getPortName().then(setPortName);
            getProtocolName().then(setProtocolName);
        }
    }, [isConnected, getPortName, getProtocolName]);

    const handleConnect = async () => {
        setConnecting(true);
        try {
            await connect();
        } finally {
            setConnecting(false);
        }
    };

    const handleSupportedOnlyChange = (checked: boolean) => {
        setSupportedOnly(checked);
        localStorage.setItem('supportedOnly', String(checked));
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
                        <Button
                            variant="contained"
                            onClick={handleConnect}
                            disabled={connecting}
                            startIcon={connecting ? <CircularProgress size={16} /> : null}
                        >
                            {connecting ? 'Connecting...' : 'Connect'}
                        </Button>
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
