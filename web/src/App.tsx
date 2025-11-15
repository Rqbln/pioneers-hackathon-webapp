import { Outlet } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import Banner from './components/Banner';
import Navbar from './components/Navbar';

export default function App(): JSX.Element {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Banner />
      <Navbar />
      <Container 
        component="main" 
        maxWidth="lg"
        sx={{ 
          flexGrow: 1,
          py: { xs: 3, sm: 4, md: 6 },
        }}
      >
        <Outlet />
      </Container>
    </Box>
  );
}
