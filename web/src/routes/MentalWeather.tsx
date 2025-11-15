import { useEffect, useState } from "react";
import { Box, Typography, Select, MenuItem, FormControl, InputLabel } from "@mui/material";
import { getTrends } from "../api/client";
import { TrendsResponse } from "../types";
import { EmptyState, PizzaLoader, WeatherIcon } from "../components/pizza";

export default function MentalWeather() {
  const [weeks, setWeeks] = useState(4);
  const [data, setData] = useState<TrendsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getTrends(weeks);
        setData(result);
      } catch (err) {
        console.error("Failed to fetch trends:", err);
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [weeks]);

  const getWeatherFromIndex = (index: number): 'sunny' | 'partly-cloudy' | 'rainy' | 'stormy' | 'snowy' => {
    if (index >= 80) return 'sunny';
    if (index >= 60) return 'partly-cloudy';
    if (index >= 40) return 'rainy';
    if (index >= 20) return 'stormy';
    return 'snowy';
  };

  const getWeatherLabel = (index: number): string => {
    if (index >= 80) return 'Sunny';
    if (index >= 60) return 'Partly Cloudy';
    if (index >= 40) return 'Rainy';
    if (index >= 20) return 'Stormy';
    return 'Snowy';
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h1" component="h1" gutterBottom>
          Mental Weather 🌤️
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Your emotional wellbeing trends visualized as weather patterns
        </Typography>
      </Box>
      
      <Box sx={{ mb: 4 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Time Period</InputLabel>
          <Select 
            value={weeks} 
            onChange={(e) => setWeeks(Number(e.target.value))}
            label="Time Period"
          >
            <MenuItem value={4}>Last 4 weeks</MenuItem>
            <MenuItem value={8}>Last 8 weeks</MenuItem>
            <MenuItem value={12}>Last 12 weeks</MenuItem>
            <MenuItem value={26}>Last 6 months</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <PizzaLoader size={120} />
        </Box>
      ) : error ? (
        <EmptyState
          icon="⚠️"
          title="Unable to load trends"
          message={error}
        />
      ) : !data || data.trends.length === 0 ? (
        <EmptyState
          icon="📊"
          title="Not enough data"
          message="Record at least 3 sessions to see your emotional weather trends."
        />
      ) : (
        <Box>
          <Box sx={{ 
            p: 3, 
            mb: 4, 
            backgroundColor: 'background.paper', 
            borderRadius: 2,
            textAlign: 'center'
          }}>
            <Typography variant="h3" gutterBottom>
              Average Wellbeing: {Math.round(data.average_index)}/100
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 2 }}>
              <WeatherIcon 
                weather={getWeatherFromIndex(data.average_index)} 
                size={48} 
                animated 
              />
              <Typography variant="h4" color="text.secondary">
                {getWeatherLabel(data.average_index)}
              </Typography>
              <Typography variant="body1">
                {data.trend_direction === 'up' ? '📈 Improving' : 
                 data.trend_direction === 'down' ? '📉 Declining' : 
                 '➡️ Stable'}
              </Typography>
            </Box>
          </Box>

          <Typography variant="h3" gutterBottom>
            Weekly Trends
          </Typography>
          <Box sx={{ 
            display: "grid", 
            gap: 2, 
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" 
          }}>
            {data.trends.map((trend, index) => (
              <Box 
                key={index} 
                sx={{ 
                  p: 2, 
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  backgroundColor: 'background.paper',
                  textAlign: "center",
                  transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  }
                }}
              >
                <Box sx={{ mb: 1 }}>
                  <WeatherIcon 
                    weather={getWeatherFromIndex(trend.emotion_index)} 
                    size={48} 
                    animated 
                  />
                </Box>
                <Typography variant="h4" gutterBottom>
                  {trend.emotion_index}/100
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {getWeatherLabel(trend.emotion_index)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Week {trend.week}
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary">
                  {trend.num_sessions} session{trend.num_sessions !== 1 ? 's' : ''}
                </Typography>
              </Box>
            ))}
          </Box>
          
          <Box sx={{ 
            mt: 4, 
            p: 2, 
            backgroundColor: 'primary.light',
            borderRadius: 2,
            border: 1,
            borderColor: 'primary.main'
          }}>
            <Typography variant="h4" gutterBottom>Legend</Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Typography variant="body2">☀️ Excellent (80-100)</Typography>
              <Typography variant="body2">⛅ Good (60-79)</Typography>
              <Typography variant="body2">🌧️ Moderate (40-59)</Typography>
              <Typography variant="body2">⛈️ Challenging (20-39)</Typography>
              <Typography variant="body2">❄️ Difficult (0-19)</Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
