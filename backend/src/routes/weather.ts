import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getWeatherData } from '../services/weatherService.js';

const router = Router();

router.get('/', authenticateToken, async (_req, res) => {
  try {
    const data = await getWeatherData();
    res.json(data);
  } catch (error) {
    console.error('Weather fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

export default router;
