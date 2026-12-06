import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import hotelsRouter from './routes/hotels.js';
import { UPLOADS_DIR } from './middleware/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'hotel-finder-api' });
});

app.use('/api/hotels', hotelsRouter);

app.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      message: 'Image file size must be 5 MB or less.',
      errors: { image: 'Image file size must be 5 MB or less.' },
    });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`Hotel Finder API server listening on http://localhost:${PORT}`);
});
