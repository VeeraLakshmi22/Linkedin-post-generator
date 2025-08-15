import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import postRoutes from './routes/generatePost.js';
import extractTextRoutes from './routes/extractText.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Route registration
app.use('/api', postRoutes);
app.use('/api', extractTextRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
