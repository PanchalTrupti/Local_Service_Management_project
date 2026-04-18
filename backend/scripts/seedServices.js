const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Service = require('../models/Service');

const seedServices = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');

    // Clear existing services
    await Service.deleteMany({});
    console.log('🗑️  Cleared existing services');

    // Create provider users if they don't exist
    const providers = [
      {
        name: 'John Electrician',
        email: 'john@electrician.com',
        password: 'password123',
        role: 'provider'
      },
      {
        name: 'Raj Plumbing',
        email: 'raj@plumbing.com',
        password: 'password123',
        role: 'provider'
      },
      {
        name: 'Clean Crew',
        email: 'clean@crew.com',
        password: 'password123',
        role: 'provider'
      },
      {
        name: 'Wood Master Carpentry',
        email: 'wood@master.com',
        password: 'password123',
        role: 'provider'
      }
    ];

    let providerIds = [];
    for (const providerData of providers) {
      let provider = await User.findOne({ email: providerData.email });
      if (!provider) {
        provider = await User.create(providerData);
        console.log(`✅ Created provider: ${providerData.name}`);
      } else {
        console.log(`⏭️  Provider already exists: ${providerData.name}`);
      }
      providerIds.push(provider._id);
    }

    // Sample services data
    const services = [
      {
        title: 'Electrical Wiring Installation',
        description: 'Professional electrical wiring for homes and offices',
        category: 'electrician',
        price: 1500,
        currency: 'INR',
        priceType: 'fixed',
        location: 'Central City',
        provider: providerIds[0],
        images: [],
        duration: 120,
        inclusions: ['Wire installation', 'Safety inspection', 'Testing'],
        exclusions: ['Electrical panel replacement'],
        requirements: ['Power should be available'],
        tags: ['electrical', 'wiring', 'installation'],
        isActive: true,
        rating: 4.8,
        totalBookings: 45
      },
      {
        title: 'Emergency Electrical Repair',
        description: 'Quick response for electrical emergencies and repairs',
        category: 'electrician',
        price: 2000,
        currency: 'INR',
        priceType: 'hourly',
        location: 'Central City',
        provider: providerIds[0],
        images: [],
        duration: 60,
        inclusions: ['Emergency response', 'Diagnosis', 'Repair'],
        exclusions: ['Major rewiring'],
        requirements: ['Access to electrical outlets'],
        tags: ['emergency', 'repair', 'electrical'],
        isActive: true,
        rating: 4.9,
        totalBookings: 67
      },
      {
        title: 'Pipe Repair and Maintenance',
        description: 'Expert pipe repair, replacement and maintenance services',
        category: 'plumber',
        price: 1200,
        currency: 'INR',
        priceType: 'per_service',
        location: 'Central City',
        provider: providerIds[1],
        images: [],
        duration: 90,
        inclusions: ['Pipe inspection', 'Repair/replacement', 'Leak sealing'],
        exclusions: ['Major plumbing overhaul'],
        requirements: ['Water supply available'],
        tags: ['plumbing', 'pipe', 'repair'],
        isActive: true,
        rating: 4.7,
        totalBookings: 52
      },
      {
        title: 'Drain Cleaning Service',
        description: 'Professional drain cleaning and unclogging services',
        category: 'plumber',
        price: 800,
        currency: 'INR',
        priceType: 'fixed',
        location: 'Central City',
        provider: providerIds[1],
        images: [],
        duration: 60,
        inclusions: ['Drain inspection', 'Cleaning', 'Maintenance tips'],
        exclusions: ['Underground drain work'],
        requirements: ['Access to drain outlets'],
        tags: ['drain', 'cleaning', 'plumbing'],
        isActive: true,
        rating: 4.6,
        totalBookings: 38
      },
      {
        title: 'Home Deep Cleaning',
        description: 'Comprehensive deep cleaning service for homes',
        category: 'cleaner',
        price: 3000,
        currency: 'INR',
        priceType: 'per_service',
        location: 'Central City',
        provider: providerIds[2],
        images: [],
        duration: 240,
        inclusions: ['Full house cleaning', 'Dusting', 'Mopping', 'Bathroom sanitization'],
        exclusions: ['Carpet cleaning', 'Window washing'],
        requirements: ['Empty house for cleaning'],
        tags: ['cleaning', 'deep cleaning', 'home'],
        isActive: true,
        rating: 4.8,
        totalBookings: 78
      },
      {
        title: 'Office Cleaning Service',
        description: 'Professional office and commercial space cleaning',
        category: 'cleaner',
        price: 5000,
        currency: 'INR',
        priceType: 'fixed',
        location: 'Central City',
        provider: providerIds[2],
        images: [],
        duration: 180,
        inclusions: ['Floor cleaning', 'Desk sanitization', 'Trash disposal'],
        exclusions: ['Carpet shampooing'],
        requirements: ['After office hours'],
        tags: ['cleaning', 'office', 'commercial'],
        isActive: true,
        rating: 4.7,
        totalBookings: 31
      },
      {
        title: 'Custom Furniture Design and Build',
        description: 'Bespoke wooden furniture design and construction',
        category: 'carpenter',
        price: 15000,
        currency: 'INR',
        priceType: 'per_service',
        location: 'Central City',
        provider: providerIds[3],
        images: [],
        duration: 480,
        inclusions: ['Design consultation', 'Material selection', 'Construction', 'Installation'],
        exclusions: ['Finishing polish'],
        requirements: ['Measurement and site visit'],
        tags: ['carpentry', 'furniture', 'custom'],
        isActive: true,
        rating: 4.9,
        totalBookings: 22
      },
      {
        title: 'Home Renovation and Repairs',
        description: 'Complete home renovation and repair solutions',
        category: 'carpenter',
        price: 20000,
        currency: 'INR',
        priceType: 'per_service',
        location: 'Central City',
        provider: providerIds[3],
        images: [],
        duration: 600,
        inclusions: ['Planning', 'Material sourcing', 'Construction', 'Finishing'],
        exclusions: ['Electrical work', 'Plumbing work'],
        requirements: ['Detailed project scope'],
        tags: ['carpentry', 'renovation', 'repair'],
        isActive: true,
        rating: 4.8,
        totalBookings: 18
      }
    ];

    // Insert services
    const createdServices = await Service.insertMany(services);
    console.log(`✅ Created ${createdServices.length} sample services`);

    // Summary
    console.log('\n📊 Seed Data Summary:');
    console.log(`   - Total Services: ${createdServices.length}`);
    console.log(`   - Categories: electrician, plumber, cleaner, carpenter`);
    console.log(`   - All services are ACTIVE and ready to display`);

    console.log('\n✨ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

seedServices();
