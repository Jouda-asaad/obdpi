import { useEffect, useState } from 'react';
import { Container, Typography, Box, CircularProgress } from '@mui/material';
import { useOBD } from '../../contexts/SocketContext';

export function FreezeData() {
    const { query } = useOBD();
    const [freezeData, setFreezeData] = useState<Record<string, unknown>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        query('FREEZE_DTC')
            .then(r => setFreezeData(typeof r.value === 'object' && r.value !== null ? r.value as Record<string, unknown> : {}))
            .catch(() => setFreezeData({}))
            .finally(() => setLoading(false));
    }, [query]);

    return (
        <Container maxWidth="md" sx={{ py: 2 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
                Freeze Frame Data
            </Typography>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
            ) : Object.keys(freezeData).length === 0 ? (
                <Typography color="text.secondary">No freeze frame data available</Typography>
            ) : (
                <pre style={{ overflow: 'auto' }}>{JSON.stringify(freezeData, null, 2)}</pre>
            )}
        </Container>
    );
}
