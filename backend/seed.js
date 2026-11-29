require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Crop = require('./models/Crop');
const Order = require('./models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agrilink_db';

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Crop.deleteMany({}),
      Order.deleteMany({})
    ]);
    console.log('Cleared existing users, crops and orders.');

    // Generate hashed passwords
    const salt = await bcrypt.genSalt(10);
    const farmerPassword = await bcrypt.hash('farmer123', salt);
    const buyerPassword = await bcrypt.hash('buyer123', salt);
    const adminPassword = await bcrypt.hash('admin123', salt);

    // Create Users
    const users = await User.create([
      {
        name: 'Kamal Perera',
        email: 'kamal@farmer.com',
        password: farmerPassword,
        role: 'farmer',
        phone: '+94 77 123 4567',
        address: 'Pulasthipura, Polonnaruwa',
        bio: 'Dedicated paddy and organic grains cultivator with 15 years experience in North Central Province.'
      },
      {
        name: 'Sunethra Bandara',
        email: 'sunethra@farmer.com',
        password: farmerPassword,
        role: 'farmer',
        phone: '+94 71 987 6543',
        address: 'Blackpool, Nuwara Eliya',
        bio: 'Highland fresh vegetable farmer specializing in organic carrots, leeks, and tomatoes.'
      },
      {
        name: 'Nimal Jayawardena',
        email: 'nimal@farmer.com',
        password: farmerPassword,
        role: 'farmer',
        phone: '+94 76 555 4321',
        address: 'Aluvihare, Matale',
        bio: 'Cultivating authentic Ceylon spices and seasonal tropical fruits with zero chemical pesticides.'
      },
      {
        name: 'Dilshan Silva',
        email: 'dilshan@buyer.com',
        password: buyerPassword,
        role: 'buyer',
        phone: '+94 77 888 9999',
        address: 'Colombo 03',
        bio: 'Head chef and procurement manager for fresh organic dining restaurants in Colombo.'
      },
      {
        name: 'Anoma Fernando',
        email: 'anoma@buyer.com',
        password: buyerPassword,
        role: 'buyer',
        phone: '+94 72 333 2222',
        address: 'Peradeniya Road, Kandy',
        bio: 'Wholesale fresh produce retailer supplying weekly fresh boxes to households in Central Province.'
      },
      {
        name: 'AgriLink Administrator',
        email: 'admin@agrilink.com',
        password: adminPassword,
        role: 'admin',
        phone: '+94 11 234 5678',
        address: 'Colombo 07',
        bio: 'AgriLink platform administrator and compliance manager.'
      }
    ]);

    const [kamal, sunethra, nimal, dilshan, anoma] = users;

    // Create Crops with high quality royalty free agriculture imagery
    const crops = await Crop.create([
      {
        farmer: kamal._id,
        name: 'Traditional Suwandel Red Rice',
        category: 'Grains',
        quantity: 250,
        unit: 'kg',
        pricePerUnit: 240,
        location: 'Polonnaruwa',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
        description: 'Heritage aromatic Sri Lankan white rice, naturally pest resistant and nutrient rich. Harvested from our certified organic field.',
        status: 'available'
      },
      {
        farmer: sunethra._id,
        name: 'Crisp Nuwara Eliya Carrots',
        category: 'Vegetables',
        quantity: 180,
        unit: 'kg',
        pricePerUnit: 320,
        location: 'Nuwara Eliya',
        image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5c317?auto=format&fit=crop&w=800&q=80',
        description: 'Freshly pulled sweet highland carrots with vibrant orange color and exceptional crunch. Packed the same morning.',
        status: 'available'
      },
      {
        farmer: sunethra._id,
        name: 'Farm Fresh Organic Tomatoes',
        category: 'Vegetables',
        quantity: 120,
        unit: 'kg',
        pricePerUnit: 260,
        location: 'Kandy',
        image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
        description: 'Vine-ripened organic tomatoes loaded with flavor. Perfect for gourmet salads, curries, and sauces.',
        status: 'available'
      },
      {
        farmer: nimal._id,
        name: 'Grade A Ceylon Cinnamon Quills',
        category: 'Spices',
        quantity: 45,
        unit: 'kg',
        pricePerUnit: 1600,
        location: 'Matale',
        image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80',
        description: 'Pure Alba-grade Ceylon cinnamon sticks carefully peeled and dried under shade. Delicate sweet aroma and authentic taste.',
        status: 'available'
      },
      {
        farmer: nimal._id,
        name: 'Sweet Jaffna Karthacolomban Mangoes',
        category: 'Fruits',
        quantity: 95,
        unit: 'kg',
        pricePerUnit: 420,
        location: 'Jaffna',
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
        description: 'Juicy tropical mangoes harvested at prime maturity. Rich golden pulp with natural sweetness and fiber free texture.',
        status: 'available'
      },
      {
        farmer: kamal._id,
        name: 'Organic Green Bird Chillies',
        category: 'Spices',
        quantity: 65,
        unit: 'kg',
        pricePerUnit: 650,
        location: 'Anuradhapura',
        image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80',
        description: 'Pungent and spicy fresh green chillies picked from our sunny dry zone plantation.',
        status: 'available'
      },
      {
        farmer: nimal._id,
        name: 'Fresh Cavendish Bananas',
        category: 'Fruits',
        quantity: 160,
        unit: 'kg',
        pricePerUnit: 180,
        location: 'Embilipitiya',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80',
        description: 'Naturally ripened bunches with smooth golden skin. Clean sweet taste and high potassium.',
        status: 'available'
      },
      {
        farmer: sunethra._id,
        name: 'Highland Sweet Potatoes',
        category: 'Tubers',
        quantity: 140,
        unit: 'kg',
        pricePerUnit: 190,
        location: 'Badulla',
        image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
        description: 'Nutritious purple skin sweet potatoes. Great for boiling, steaming or baking into healthy wholesome meals.',
        status: 'available'
      }
    ]);

    // Create Initial Orders
    await Order.create([
      {
        buyer: dilshan._id,
        farmer: sunethra._id,
        crop: crops[1]._id, // Carrots
        quantity: 20,
        total: 20 * 320,
        deliveryAddress: 'Green Kitchen Restaurant, Colombo 03',
        notes: 'Please pack in ventilated crates for delivery by 8 AM.',
        status: 'confirmed'
      },
      {
        buyer: anoma._id,
        farmer: kamal._id,
        crop: crops[0]._id, // Red Rice
        quantity: 50,
        total: 50 * 240,
        deliveryAddress: 'Wholesale Depot, Kandy',
        notes: 'Packed in double-stitched 25kg bags.',
        status: 'pending'
      },
      {
        buyer: dilshan._id,
        farmer: nimal._id,
        crop: crops[3]._id, // Cinnamon
        quantity: 5,
        total: 5 * 1600,
        deliveryAddress: 'Colombo 03 Central Store',
        notes: 'Sealed vacuum packs preferred.',
        status: 'completed'
      }
    ]);

    console.log('Database seeded successfully with users, crops, and orders!');
    console.log('\nSample Credentials:');
    console.log('Farmer: kamal@farmer.com / farmer123');
    console.log('Farmer: sunethra@farmer.com / farmer123');
    console.log('Buyer: dilshan@buyer.com / buyer123');
    console.log('Buyer: anoma@buyer.com / buyer123');
    console.log('Admin: admin@agrilink.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
