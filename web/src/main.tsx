import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ThemeProvider from './theme/ThemeProvider';
import App from './App';
import Dashboard from './routes/Dashboard';
import Recorder from './routes/Recorder';
import History from './routes/History';
import Settings from './routes/Settings';
import Report from './routes/Report';
import MentalWeather from './routes/MentalWeather';

const root = createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<Dashboard />} />
            <Route path="recorder" element={<Recorder />} />
            <Route path="history" element={<History />} />
            <Route path="settings" element={<Settings />} />
            <Route path="report" element={<Report />} />
            <Route path="weather" element={<MentalWeather />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
