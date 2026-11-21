const express = require('express');
const dotenv = require('dotenv');
const { connectDB } = require('./configs/db');
const cors = require('cors');
const morgan = require('morgan');

dotenv.config();
const app = express();
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true
}));

app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Mount all routes
app.use('/students', require('./routes/studentRoutes'));
app.use('/teachers', require('./routes/teacherRoutes'));
app.use('/subjects', require('./routes/subjectRoutes'));
app.use('/classes', require('./routes/classRoutes'));
app.use('/fees', require('./routes/feesRoutes'));
app.use('/attendence', require('./routes/attendenceRoutes'));
app.use('/attendance', require('./routes/attendenceRoutes')); // alias for conventional spelling
app.use('/exam', require('./routes/examRoutes'));
app.use('/exams', require('./routes/examRoutes'));
app.use('/notices', require('./routes/noticeRoutes'));
app.use('/assignments', require('./routes/assignmentRoutes'));
app.use('/teacher_subject', require('./routes/teacher_subjectRoutes'));
app.use('/users', require('./routes/userRoutes'));
app.use('/auth', require('./routes/authRoutes'));
app.use('/login', require('./routes/authRoutes'));

const errorHandler = require('./middlewares/errorHandler');
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

const start = async () => {
  await connectDB();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

start().catch((error) => {
  console.error(`Server failed to start: ${error.message}`);
  process.exitCode = 1;
});
