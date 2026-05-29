const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const auth = require('./routes/authRoutes');
const users = require('./routes/userRoutes');
const doctors = require('./routes/doctorRoutes');
const appointments = require('./routes/appointmentRoutes');
const admin = require('./routes/adminRoutes');
const prescriptions = require('./routes/prescriptionRoutes');
const blogs = require('./routes/blogRoutes');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/doctors', doctors);
app.use('/api/appointments', appointments);
app.use('/api/admin', admin);
app.use('/api/prescriptions', prescriptions);
app.use('/api/blogs', blogs);

app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));
