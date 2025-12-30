import { useState, useEffect, useCallback } from 'react';
import { Box, Fab, Typography, Chip } from '@mui/material';
import Grid from '@mui/material/Grid';
import AddIcon from '@mui/icons-material/Add';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { useOBD } from '../../contexts/SocketContext';
import { useDashboard } from '../../hooks';
import type { Sensor } from '../../types';
import { NumericCard, CurveCard, GaugeCard, CardForm } from './components';

interface SortableCardProps {
    sensor: Sensor;
    onEdit: (sensor: Sensor) => void;
}

function SortableCard({ sensor, onEdit }: SortableCardProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: sensor.id || sensor.index });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const getCardComponent = () => {
        switch (sensor.type) {
            case 'curve':
                return <CurveCard sensor={sensor} onClick={() => onEdit(sensor)} />;
            case 'gauge':
            case 'gauge-full':
            case 'gauge-semi':
                return <GaugeCard sensor={sensor} onClick={() => onEdit(sensor)} />;
            case 'numeric':
            default:
                return <NumericCard sensor={sensor} onClick={() => onEdit(sensor)} />;
        }
    };

    // Use custom colspan/rowspan or fall back to type-based defaults
    const getDefaultColspan = () => {
        switch (sensor.type) {
            case 'curve': return 12;
            default: return 6;
        }
    };

    const getDefaultRowspan = () => {
        switch (sensor.type) {
            case 'numeric': return 1;
            default: return 2;
        }
    };

    const colspan = sensor.colspan ?? getDefaultColspan();
    const rowspan = sensor.rowspan ?? getDefaultRowspan();
    const rowHeight = rowspan === 1 ? 100 : rowspan === 2 ? 200 : 300;

    return (
        <Grid
            size={{ xs: colspan, md: Math.max(3, colspan / 2) }}
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            sx={{
                height: rowHeight,
                minHeight: rowHeight - 20,
            }}
        >
            {getCardComponent()}
        </Grid>
    );
}

export function Dashboard() {
    const { isConnected, status, watch, unwatch } = useOBD();
    const { dashboard, loading, create, update, remove, updateDashboard } = useDashboard();

    const [formOpen, setFormOpen] = useState(false);
    const [editingSensor, setEditingSensor] = useState<Sensor | undefined>();
    const [isNew, setIsNew] = useState(false);
    const [localDashboard, setLocalDashboard] = useState<Sensor[]>([]);

    const dndSensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        const sorted = [...dashboard].sort((a, b) => a.index - b.index);
        setLocalDashboard(sorted);
    }, [dashboard]);

    useEffect(() => {
        if (localDashboard.length > 0) {
            const cmds = localDashboard.map(s => s.command);
            watch(cmds);
            return () => unwatch(cmds);
        }
    }, [localDashboard, watch, unwatch]);

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            setLocalDashboard((items) => {
                const oldIndex = items.findIndex(i => (i.id || i.index) === active.id);
                const newIndex = items.findIndex(i => (i.id || i.index) === over.id);
                const newItems = arrayMove(items, oldIndex, newIndex);
                const updated = newItems.map((item, i) => ({ ...item, index: i }));
                updateDashboard(updated);
                return updated;
            });
        }
    }, [updateDashboard]);

    const handleEdit = (sensor: Sensor) => {
        setEditingSensor(sensor);
        setIsNew(false);
        setFormOpen(true);
    };

    const handleAdd = () => {
        setEditingSensor({ index: localDashboard.length, type: 'gauge', command: '' });
        setIsNew(true);
        setFormOpen(true);
    };

    const handleSave = (sensor: Sensor) => {
        if (isNew) {
            create(sensor);
        } else {
            update(sensor);
        }
    };

    const handleDelete = (id: number) => {
        remove(id);
    };

    return (
        <Box sx={{ p: 2, pb: 10 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Chip
                    label={status}
                    color={isConnected ? 'success' : 'default'}
                    size="small"
                    sx={{ fontWeight: 500 }}
                />
            </Box>

            {loading ? (
                <Typography color="text.secondary">Loading dashboard...</Typography>
            ) : localDashboard.length === 0 ? (
                <Box sx={{ textAlign: 'center', mt: 8 }}>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        No dashboard cards yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Tap the + button to add your first card
                    </Typography>
                </Box>
            ) : (
                <DndContext
                    sensors={dndSensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={localDashboard.map(s => s.id || s.index)}
                        strategy={rectSortingStrategy}
                    >
                        <Grid container spacing={2}>
                            {localDashboard.map((sensor) => (
                                <SortableCard
                                    key={sensor.id || sensor.index}
                                    sensor={sensor}
                                    onEdit={handleEdit}
                                />
                            ))}
                        </Grid>
                    </SortableContext>
                </DndContext>
            )}

            <Fab
                color="primary"
                aria-label="add"
                onClick={handleAdd}
                sx={{
                    position: 'fixed',
                    bottom: 16,
                    right: 16,
                }}
            >
                <AddIcon />
            </Fab>

            <CardForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSave={handleSave}
                onDelete={handleDelete}
                initialData={editingSensor}
                isNew={isNew}
            />
        </Box>
    );
}
