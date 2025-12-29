import { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Fab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useCrud } from '../../hooks';
import type { MaintenanceRecord } from '../../types';
import { format } from 'date-fns';

export function Maintenance() {
    const { data: records, loading, create, update, remove } = useCrud<MaintenanceRecord>('maintenance');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
    const [formData, setFormData] = useState<Partial<MaintenanceRecord>>({});

    const handleAdd = () => {
        setEditingRecord(null);
        setFormData({ date: format(new Date(), 'yyyy-MM-dd'), description: '', mileage: undefined, cost: undefined, notes: '' });
        setDialogOpen(true);
    };

    const handleEdit = (record: MaintenanceRecord) => {
        setEditingRecord(record);
        setFormData(record);
        setDialogOpen(true);
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this record?')) {
            remove(id);
        }
    };

    const handleSave = () => {
        if (editingRecord?.id) {
            update({ ...formData, id: editingRecord.id } as MaintenanceRecord);
        } else {
            create(formData as Omit<MaintenanceRecord, 'id'>);
        }
        setDialogOpen(false);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight="bold">
                        Maintenance
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Track your vehicle maintenance records
                    </Typography>
                </Box>
            </Box>

            {loading ? (
                <Typography color="text.secondary">Loading...</Typography>
            ) : records.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        No maintenance records yet
                    </Typography>
                    <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
                        Add First Record
                    </Button>
                </Box>
            ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell align="right">Mileage</TableCell>
                                <TableCell align="right">Cost</TableCell>
                                <TableCell>Notes</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {records.map((record) => (
                                <TableRow key={record.id} hover>
                                    <TableCell>{record.date}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{record.description}</TableCell>
                                    <TableCell align="right">{record.mileage?.toLocaleString() ?? '-'}</TableCell>
                                    <TableCell align="right">{record.cost ? `$${record.cost.toFixed(2)}` : '-'}</TableCell>
                                    <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{record.notes}</TableCell>
                                    <TableCell align="right">
                                        <IconButton size="small" onClick={() => handleEdit(record)}>
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" color="error" onClick={() => handleDelete(record.id!)}>
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Fab color="primary" sx={{ position: 'fixed', bottom: 16, right: 16 }} onClick={handleAdd}>
                <AddIcon />
            </Fab>

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editingRecord ? 'Edit Record' : 'Add Record'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                        <TextField label="Date" type="date" value={formData.date || ''} onChange={(e) => setFormData({ ...formData, date: e.target.value })} InputLabelProps={{ shrink: true }} fullWidth />
                        <TextField label="Description" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} fullWidth required />
                        <TextField label="Mileage" type="number" value={formData.mileage ?? ''} onChange={(e) => setFormData({ ...formData, mileage: e.target.value ? Number(e.target.value) : undefined })} fullWidth />
                        <TextField label="Cost ($)" type="number" value={formData.cost ?? ''} onChange={(e) => setFormData({ ...formData, cost: e.target.value ? Number(e.target.value) : undefined })} fullWidth />
                        <TextField label="Notes" value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} multiline rows={3} fullWidth />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained" disabled={!formData.description}>Save</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
