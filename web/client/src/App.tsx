import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Box, AppBar, Toolbar, IconButton, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';

import { ThemeProvider } from './contexts/ThemeContext';
import { OBDProvider, AppSocketProvider } from './contexts/SocketContext';

import { Menu } from './features/menu';
import { Dashboard } from './features/dashboard';
import { DataStream } from './features/data-stream';
import { Diagnostics, FreezeData } from './features/diagnostics';
import { RealtimeCurves } from './features/realtime-curves';
import { Maintenance } from './features/maintenance';
import { Settings } from './features/settings';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/' || location.pathname === '';

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.includes('/diagnostics/freeze-data')) return 'Freeze Data';
    if (path.includes('/diagnostics')) return 'Diagnostics';
    if (path.includes('/data-stream')) return 'Data Stream';
    if (path.includes('/realtime-curves')) return 'Realtime Curves';
    if (path.includes('/maintenance')) return 'Maintenance';
    if (path.includes('/settings')) return 'Settings';
    return 'OnBoardPi';
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!isHome && (
        <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(10px)' }}>
          <Toolbar>
            <IconButton edge="start" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {getPageTitle()}
            </Typography>
            <IconButton onClick={() => navigate('/')}>
              <HomeIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
      )}

      <Box component="main" sx={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/data-stream" element={<DataStream />} />
          <Route path="/diagnostics" element={<Diagnostics />} />
          <Route path="/diagnostics/freeze-data" element={<FreezeData />} />
          <Route path="/realtime-curves" element={<RealtimeCurves />} />
          <Route path="/maintenance" element={<Maintenance />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppSocketProvider>
        <OBDProvider>
          <HashRouter>
            <AppContent />
          </HashRouter>
        </OBDProvider>
      </AppSocketProvider>
    </ThemeProvider>
  );
}

export default App;
