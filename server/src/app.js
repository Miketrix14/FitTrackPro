import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes.js';
import patientRoutes from './routes/patient.routes.js';
import routineRoutes from './routes/routine.routes.js';
import statsRoutes from './routes/stats.routes.js';
import progressRoutes from './routes/progress.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import planRoutes from './routes/plan.routes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/plans', planRoutes);

app.use((err, req, res, next) => {
  console.error('Unexpected error', err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

export default app;
