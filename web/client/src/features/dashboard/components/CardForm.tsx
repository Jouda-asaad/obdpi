import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Autocomplete,
    Box,
} from '@mui/material';
import type { Sensor, OBDCommand } from '../../../types';
import { useOBD } from '../../../contexts/SocketContext';

interface CardFormProps {
    open: boolean;
    onClose: () => void;
    onSave: (sensor: Sensor) => void;
    onDelete?: (id: number) => void;
    initialData?: Sensor;
    isNew?: boolean;
}

const CARD_TYPES = [
    { value: 'gauge', label: 'Gauge (Full)' },
    { value: 'gauge-semi', label: 'Gauge (Semi)' },
    { value: 'curve', label: 'Curve Chart' },
    { value: 'numeric', label: 'Numeric' },
];

export function CardForm({ open, onClose, onSave, onDelete, initialData, isNew = false }: CardFormProps) {
    const { getAllCommands } = useOBD();
    const [commands, setCommands] = useState<OBDCommand[]>([]);
    const [sensor, setSensor] = useState<Sensor>(
        initialData || { index: 0, type: 'gauge', command: '' }
    );

    useEffect(() => {
        if (open) {
            getAllCommands().then((modes) => {
                const allCommands = modes.flat().filter(Boolean);
                setCommands(allCommands);
            });
        }
    }, [open, getAllCommands]);

    useEffect(() => {
        if (initialData) {
            setSensor(initialData);
        }
    }, [initialData]);

    const handleSave = () => {
        onSave(sensor);
        onClose();
    };

    const handleDelete = () => {
        if (sensor.id && onDelete) {
            onDelete(sensor.id);
            onClose();
        }
    };

    const selectedCommand = commands.find(c => c.name === sensor.command) || null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{isNew ? 'Add Dashboard Card' : 'Edit Dashboard Card'}</DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                    <FormControl fullWidth>
                        <InputLabel>Card Type</InputLabel>
                        <Select
                            value={sensor.type}
                            label="Card Type"
                            onChange={(e) => setSensor({ ...sensor, type: e.target.value as Sensor['type'] })}
                        >
                            {CARD_TYPES.map((type) => (
                                <MenuItem key={type.value} value={type.value}>
                                    {type.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Autocomplete
                        options={commands}
                        getOptionLabel={(option) => `${option.name} - ${option.desc}`}
                        value={selectedCommand}
                        onChange={(_, newValue) => {
                            setSensor({ ...sensor, command: newValue?.name || '' });
                        }}
                        renderInput={(params) => (
                            <TextField {...params} label="OBD Command" placeholder="Select a command..." />
                        )}
                        isOptionEqualToValue={(option, value) => option.name === value.name}
                    />

                    {(sensor.type === 'gauge' || sensor.type === 'gauge-semi') && (
                        <>
                            <TextField
                                label="Minimum Value"
                                type="number"
                                value={sensor.min ?? 0}
                                onChange={(e) => setSensor({ ...sensor, min: Number(e.target.value) })}
                                fullWidth
                            />
                            <TextField
                                label="Maximum Value"
                                type="number"
                                value={sensor.max ?? 100}
                                onChange={(e) => setSensor({ ...sensor, max: Number(e.target.value) })}
                                fullWidth
                            />
                        </>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                {!isNew && sensor.id && (
                    <Button onClick={handleDelete} color="error">
                        Delete
                    </Button>
                )}
                <Box sx={{ flex: 1 }} />
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSave} variant="contained" disabled={!sensor.command}>
                    {isNew ? 'Add' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
