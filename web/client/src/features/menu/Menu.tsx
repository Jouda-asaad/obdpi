import { useNavigate } from 'react-router-dom';
import { Box, Card, CardActionArea, CardContent, Typography, Container } from '@mui/material';
import Grid from '@mui/material/Grid';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ErrorIcon from '@mui/icons-material/Error';
import TimelineIcon from '@mui/icons-material/Timeline';
import TableChartIcon from '@mui/icons-material/TableChart';
import BuildIcon from '@mui/icons-material/Build';
import SettingsIcon from '@mui/icons-material/Settings';

interface MenuItemProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    path: string;
    color: string;
}

const menuItems: MenuItemProps[] = [
    {
        title: 'Dashboard',
        description: 'Visualize gauges, curves and numeric values',
        icon: <DashboardIcon sx={{ fontSize: 48 }} />,
        path: '/dashboard',
        color: '#2196f3',
    },
    {
        title: 'Diagnostics',
        description: 'View diagnostic trouble codes',
        icon: <ErrorIcon sx={{ fontSize: 48 }} />,
        path: '/diagnostics',
        color: '#f44336',
    },
    {
        title: 'Data Stream',
        description: 'View all OBD parameters at once',
        icon: <TableChartIcon sx={{ fontSize: 48 }} />,
        path: '/data-stream',
        color: '#4caf50',
    },
    {
        title: 'Realtime Curves',
        description: 'Fullscreen realtime charts',
        icon: <TimelineIcon sx={{ fontSize: 48 }} />,
        path: '/realtime-curves',
        color: '#9c27b0',
    },
    {
        title: 'Maintenance',
        description: 'Track vehicle maintenance records',
        icon: <BuildIcon sx={{ fontSize: 48 }} />,
        path: '/maintenance',
        color: '#ff9800',
    },
    {
        title: 'Settings',
        description: 'Configure connection and preferences',
        icon: <SettingsIcon sx={{ fontSize: 48 }} />,
        path: '/settings',
        color: '#607d8b',
    },
];

function MenuItem({ title, description, icon, path, color }: MenuItemProps) {
    const navigate = useNavigate();

    return (
        <Card
            sx={{
                height: '100%',
                background: `linear-gradient(135deg, ${color}22 0%, ${color}11 100%)`,
                border: `1px solid ${color}44`,
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 12px 30px ${color}33`,
                },
            }}
        >
            <CardActionArea onClick={() => navigate(path)} sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                    <Box sx={{ color, mb: 2 }}>{icon}</Box>
                    <Typography variant="h6" gutterBottom fontWeight="bold">
                        {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {description}
                    </Typography>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}

export function Menu() {
    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    OnBoardPi
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Vehicle diagnostics and monitoring
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {menuItems.map((item) => (
                    <Grid size={{ xs: 6, md: 4 }} key={item.path}>
                        <MenuItem {...item} />
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
}
