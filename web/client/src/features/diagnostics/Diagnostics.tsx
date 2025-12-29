import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    List,
    ListItem,
    ListItemText,
    Chip,
    Button,
    Alert,
    CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useOBD } from '../../contexts/SocketContext';

interface DTCResponse {
    [code: string]: string;
}

export function Diagnostics() {
    const navigate = useNavigate();
    const { isConnected, query, clearDTCs } = useOBD();
    const [storedDTCs, setStoredDTCs] = useState<DTCResponse>({});
    const [pendingDTCs, setPendingDTCs] = useState<DTCResponse>({});
    const [loading, setLoading] = useState(true);
    const [clearing, setClearing] = useState(false);

    useEffect(() => {
        loadDTCs();
    }, []);

    const loadDTCs = async () => {
        setLoading(true);
        try {
            const [stored, pending] = await Promise.all([
                query('GET_DTC').then(r => (typeof r.value === 'object' && r.value !== null ? r.value : {}) as DTCResponse).catch(() => ({})),
                query('GET_CURRENT_DTC').then(r => (typeof r.value === 'object' && r.value !== null ? r.value : {}) as DTCResponse).catch(() => ({})),
            ]);
            setStoredDTCs(stored);
            setPendingDTCs(pending);
        } catch {
            console.error('Failed to load DTCs');
        }
        setLoading(false);
    };

    const handleClear = async () => {
        if (!confirm('Are you sure you want to clear all diagnostic trouble codes?')) return;
        setClearing(true);
        try {
            await clearDTCs();
            await loadDTCs();
        } catch {
            console.error('Failed to clear DTCs');
        }
        setClearing(false);
    };

    const storedCount = Object.keys(storedDTCs).length;
    const pendingCount = Object.keys(pendingDTCs).length;

    return (
        <Container maxWidth="md" sx={{ py: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight="bold">
                        Diagnostics
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        View and clear diagnostic trouble codes
                    </Typography>
                </Box>
                <Chip
                    label={isConnected ? 'Connected' : 'Disconnected'}
                    color={isConnected ? 'success' : 'default'}
                    size="small"
                />
            </Box>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {storedCount === 0 && pendingCount === 0 && (
                        <Alert severity="success" sx={{ mb: 2 }}>
                            No diagnostic trouble codes found!
                        </Alert>
                    )}

                    <Accordion defaultExpanded={storedCount > 0}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography fontWeight="bold">
                                Stored DTCs
                                <Chip label={storedCount} size="small" color={storedCount > 0 ? 'error' : 'default'} sx={{ ml: 1 }} />
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            {storedCount === 0 ? (
                                <Typography color="text.secondary">No stored codes</Typography>
                            ) : (
                                <List dense>
                                    {Object.entries(storedDTCs).map(([code, description]) => (
                                        <ListItem key={code}>
                                            <ListItemText
                                                primary={<Typography fontFamily="monospace" fontWeight="bold">{code}</Typography>}
                                                secondary={description}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </AccordionDetails>
                    </Accordion>

                    <Accordion defaultExpanded={pendingCount > 0}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography fontWeight="bold">
                                Pending DTCs
                                <Chip label={pendingCount} size="small" color={pendingCount > 0 ? 'warning' : 'default'} sx={{ ml: 1 }} />
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            {pendingCount === 0 ? (
                                <Typography color="text.secondary">No pending codes</Typography>
                            ) : (
                                <List dense>
                                    {Object.entries(pendingDTCs).map(([code, description]) => (
                                        <ListItem key={code}>
                                            <ListItemText
                                                primary={<Typography fontFamily="monospace" fontWeight="bold">{code}</Typography>}
                                                secondary={description}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </AccordionDetails>
                    </Accordion>

                    <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                        <Button variant="outlined" onClick={() => navigate('/diagnostics/freeze-data')}>
                            View Freeze Data
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleClear}
                            disabled={clearing || (storedCount === 0 && pendingCount === 0)}
                        >
                            {clearing ? 'Clearing...' : 'Clear DTCs'}
                        </Button>
                    </Box>
                </>
            )}
        </Container>
    );
}
