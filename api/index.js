// Vercel runs this file as one function. vercel.json sends every /api/... request here,
// and the same Express app that runs on your PC answers it.
import app from '../server/app.js';

export default app;
