require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agrilink_db';

const createOrUpdateAdmin = async () => {
  const args = process.argv.slice(2);
  const email = (args[0] || 'admin@agrilink.com').toLowerCase().trim();
  const password = args[1] || 'admin123';
  const name = args[2] || 'AgriLink Administrator';

  try {
    console.log(`Connecting to database at ${MONGO_URI}...`);
    await mongoose.connect(MONGO_URI);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let user = await User.findOne({ email });

    if (user) {
      console.log(`Existing user found with email "${email}". Upgrading to admin...`);
      user.role = 'admin';
      user.password = hashedPassword;
      if (name) user.name = name;
      await user.save();
      console.log(`User "${email}" is now an Administrator!`);
    } else {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'admin',
        phone: '+94 11 234 5678',
        address: 'Colombo 07',
        bio: 'Platform Master Administrator'
      });
      console.log(`New Admin account created successfully for "${email}"!`);
    }

    console.log('\n--- Admin Credentials ---');
    console.log(`Email:    ${email}`);
    console.log(`Password: ${password}`);
    console.log('-------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Failed to create admin account:', error.message);
    process.exit(1);
  }
};

createOrUpdateAdmin();
