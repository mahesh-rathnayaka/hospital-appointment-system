const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany(); await Doctor.deleteMany();

  const adminPass = await bcrypt.hash('password123', 12);
  const admin = await User.create({ name: 'Admin User', email: 'admin@medbook.com', password: adminPass, role: 'admin' });

  const doctors = [
    { name: 'Dr. Chaminda Silva', spec: 'Cardiologist', fee: 3500, hospital: 'Colombo National Hospital' },
    { name: 'Dr. Priya Fernando', spec: 'Dermatologist', fee: 2500, hospital: 'Lanka Hospitals' },
    { name: 'Dr. Roshan Perera', spec: 'Neurologist', fee: 4000, hospital: 'Asiri Hospital' },
    { name: 'Dr. Amali Jayawardena', spec: 'Pediatrician', fee: 2000, hospital: 'Lady Ridgeway Hospital' },
  ];

  for (const d of doctors) {
    const pass = await bcrypt.hash('password123', 12);
    const user = await User.create({ name: d.name, email: `${d.name.split(' ')[1].toLowerCase()}@medbook.com`, password: pass, role: 'doctor' });
    await Doctor.create({ user: user._id, specialization: d.spec, consultationFee: d.fee, hospital: d.hospital, experience: Math.floor(Math.random() * 15) + 3, isVerified: true, availableDays: ['Mon','Tue','Wed','Thu','Fri'], rating: (4 + Math.random()).toFixed(1) });
  }

  console.log('Seeded successfully!');
  process.exit();
};

seed().catch(console.error);