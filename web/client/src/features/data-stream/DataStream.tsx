import { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Tabs,
    Tab,
    Chip,
} from '@mui/material';
import { useOBD } from '../../contexts/SocketContext';
import type { OBDCommand } from '../../types';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
    return (
        <div hidden={value !== index} style={{ paddingTop: 16 }}>
            {value === index && children}
        </div>
    );
}

export function DataStream() {
    const { isConnected, watchingData, watch, unwatch, getAllCommands } = useOBD();
    const [commands, setCommands] = useState<OBDCommand[][]>([]);
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        getAllCommands().then(setCommands);
    }, [getAllCommands]);

    useEffect(() => {
        if (commands[tabValue]) {
            const cmds = commands[tabValue].filter(Boolean).map(c => c.name);
            watch(cmds);
            return () => unwatch(cmds);
        }
    }, [tabValue, commands, watch, unwatch]);

    return (
        <Container maxWidth="lg" sx={{ py: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Typography variant="h5" fontWeight="bold">
                    Data Stream
                </Typography>
                <Chip
                    label={isConnected ? 'Connected' : 'Disconnected'}
                    color={isConnected ? 'success' : 'default'}
                    size="small"
                />
            </Box>

            <Paper sx={{ borderRadius: 2 }}>
                <Tabs
                    value={tabValue}
                    onChange={(_, v) => setTabValue(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {commands.map((_, index) => (
                        <Tab key={index} label={`Mode ${index + 1}`} />
                    ))}
                </Tabs>

                {commands.map((mode, index) => (
                    <TabPanel key={index} value={tabValue} index={index}>
                        <TableContainer sx={{ maxHeight: 'calc(100vh - 200px)' }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Command</TableCell>
                                        <TableCell>Description</TableCell>
                                        <TableCell align="right">Value</TableCell>
                                        <TableCell align="right">Unit</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {mode.filter(Boolean).map((cmd) => {
                                        const response = watchingData[cmd.name];
                                        return (
                                            <TableRow key={cmd.name} hover>
                                                <TableCell sx={{ fontFamily: 'monospace' }}>{cmd.name}</TableCell>
                                                <TableCell>{cmd.desc}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                                    {response?.value ?? '--'}
                                                </TableCell>
                                                <TableCell align="right" sx={{ color: 'text.secondary' }}>
                                                    {response?.unit ?? ''}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </TabPanel>
                ))}
            </Paper>
        </Container>
    );
}
