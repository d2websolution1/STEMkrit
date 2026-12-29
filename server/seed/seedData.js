import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Product from '../models/Product.js';
import Location from '../models/Location.js';
import Lab from '../models/Lab.js';
import Order from '../models/Order.js';
import Certificate from '../models/Certificate.js';
import Enquiry from '../models/Enquiry.js';
import LiveClass from '../models/LiveClass.js';
import TestSeries from '../models/TestSeries.js';
import QuestionPaper from '../models/QuestionPaper.js';
import ExamAttempt from '../models/ExamAttempt.js';
import Review from '../models/Review.js';
import Discussion from '../models/Discussion.js';
import Testimonial from '../models/Testimonial.js';
import Admission from '../models/Admission.js';
import FeePayment from '../models/FeePayment.js';
import Event from '../models/Event.js';
import BlogPost from '../models/BlogPost.js';
import Career from '../models/Career.js';
import GalleryItem from '../models/GalleryItem.js';
import ProjectShowcase from '../models/ProjectShowcase.js';
import Assignment from '../models/Assignment.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';
import SiteSettings from '../models/SiteSettings.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import PayrollSlip from '../models/PayrollSlip.js';
import StaffTask from '../models/StaffTask.js';
import Timetable from '../models/Timetable.js';
import Transport from '../models/Transport.js';
import LibraryBook from '../models/LibraryBook.js';

const SAMPLE_VIDEOS = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
];

const PRODUCT_NAMES = [
  ['STEMkrit Smart Rover Robotics Kit', 'Robotics Kits', 1999, 2499, 'Bestseller'],
  ['Arduino Uno R3 Ultimate Starter Kit', 'Microcontrollers & IoT', 1499, 1899, 'Popular'],
  ['4-Channel Line Follower Robot Kit', 'Robotics Kits', 1299, 1599, ''],
  ['ESP32 Wi-Fi & Bluetooth IoT Dev Board', 'Microcontrollers & IoT', 649, 899, 'New'],
  ['STEMkrit Mini Quadcopter Drone Kit', 'Drones & Aeromodelling', 3499, 4299, 'Hot'],
  ['3D Printing Pen with 12 PLA Filaments', '3D Printing & Prototyping', 1799, 2299, ''],
  ['Ultrasonic Obstacle Avoidance Car Kit', 'Robotics Kits', 1599, 1999, ''],
  ['Raspberry Pi 5 8GB Coding Bundle', 'Microcontrollers & IoT', 7999, 8999, 'Pro'],
  ['Solar Powered Science Explorer Kit', 'Science & STEM Kits', 899, 1199, 'Eco'],
  ['37-in-1 Ultimate Sensor Module Pack', 'Sensors & Modules', 1199, 1499, 'Bestseller'],
  ['AI & Machine Learning Handbook for Youth', 'AI & Coding Books', 499, 699, ''],
  ['Python Programming Workbook (Vol 1)', 'AI & Coding Books', 399, 550, ''],
  ['6-DOF Robotic Arm Assembly Kit', 'Robotics Kits', 4499, 5499, 'Pro'],
  ['Bionic Hand Servo Control Kit', 'Robotics Kits', 2799, 3299, ''],
  ['NodeMCU ESP8266 Smart Home Kit', 'Microcontrollers & IoT', 1099, 1399, ''],
  ['Soldering Iron Station & Multimeter Kit', 'Lab Equipment', 1399, 1799, ''],
  ['Breadboard & 400 Jumper Wires Combo', 'Sensors & Modules', 349, 499, ''],
  ['FPV Micro Racing Drone Frame & Motors', 'Drones & Aeromodelling', 2999, 3699, ''],
  ['Brushless Gimbal & Flight Controller Set', 'Drones & Aeromodelling', 4999, 5999, ''],
  ['Desktop 3D Printer PLA Filament (1kg)', '3D Printing & Prototyping', 899, 1199, ''],
  ['Resin Prototyping Starter Bottle (500ml)', '3D Printing & Prototyping', 1299, 1599, ''],
  ['Magnetism & Electromagnetics Lab Box', 'Science & STEM Kits', 799, 999, ''],
  ['Chemistry Crystal & Volcano Lab Kit', 'Science & STEM Kits', 699, 899, ''],
  ['Optical Microscope 1200x Student Edition', 'Lab Equipment', 2499, 2999, ''],
  ['Digital Oscilloscope Pocket Edition', 'Lab Equipment', 3299, 3999, 'Pro'],
  ['DHT22 Temperature & Humidity Sensor Pack', 'Sensors & Modules', 299, 399, ''],
  ['RFID RC522 Smart Access Card Module', 'Sensors & Modules', 249, 349, ''],
  ['MPU6050 6-Axis Gyroscope Accelerometer', 'Sensors & Modules', 229, 299, ''],
  ['LIDAR Distance & Mapping Sensor', 'Sensors & Modules', 3899, 4599, 'Pro'],
  ['React & MERN Stack Full-Stack Guide', 'AI & Coding Books', 599, 799, 'Bestseller'],
  ['Data Science with Python & Pandas Book', 'AI & Coding Books', 549, 749, ''],
  ['Robotics & Mechatronics Lab Manual', 'AI & Coding Books', 449, 599, ''],
  ['Bluetooth Controlled Soccer Bot Kit', 'Robotics Kits', 2199, 2699, ''],
  ['Voice Controlled AI Assistant DIY Kit', 'Microcontrollers & IoT', 2599, 3199, 'New'],
  ['Smart Irrigation & Soil Moisture IoT Kit', 'Microcontrollers & IoT', 1199, 1499, 'Eco'],
  ['Hydraulic Excavator Wooden STEM Model', 'Science & STEM Kits', 599, 799, ''],
  ['Wind Turbine Renewable Energy Kit', 'Science & STEM Kits', 749, 999, ''],
  ['Glider & Aerodynamics Workshop Pack', 'Drones & Aeromodelling', 899, 1199, ''],
  ['LiPo 3S 2200mAh Battery & Smart Charger', 'Drones & Aeromodelling', 1699, 2099, ''],
  ['Laser Cut Acrylic Robot Chassis Set', '3D Printing & Prototyping', 499, 699, ''],
  ['CNC & 3D CAD Design Workbook', '3D Printing & Prototyping', 449, 599, ''],
  ['ATL Tinkering Lab Complete Bench Kit', 'Lab Equipment', 9999, 11999, 'Institutional'],
  ['ICT Smart Classroom Coding Headset', 'Lab Equipment', 1299, 1699, ''],
  ['Servo Motor SG90 Pack of 6', 'Sensors & Modules', 549, 699, ''],
  ['OLED 0.96" I2C Display Module Pack', 'Sensors & Modules', 399, 499, ''],
  ['Sumo Battle Bot Heavy Duty Kit', 'Robotics Kits', 3199, 3899, 'Hot'],
  ['Gesture Controlled Robotic Car Kit', 'Robotics Kits', 1899, 2399, ''],
  ['Micro:bit V2 Classroom Coding Kit', 'Microcontrollers & IoT', 2299, 2799, ''],
  ['Periscope & Optics Science Experiment Kit', 'Science & STEM Kits', 549, 699, ''],
  ['Precision Screwdriver & Electronics Toolset', 'Lab Equipment', 799, 999, ''],
];

export async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    console.log('Seeding STEMkrit database with initial data...');

  const adminPass = await bcrypt.hash('admin123', 10);
  const studentPass = await bcrypt.hash('student123', 10);

  const locations = await Location.insertMany([
    {
      city: 'Noida',
      state: 'Uttar Pradesh',
      address: 'Plot 42, Sector 62, Institutional Area, Noida, UP 201309',
      phone: '+91 98110 45101',
      email: 'noida@stemkrit.com',
      labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
      studentsCount: 3450,
      centerHead: 'Dr. Vikram Mehta',
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
    },
    {
      city: 'Gurugram',
      state: 'Haryana',
      address: 'Tower B, DLF Cyber Hub Annex, Sector 24, Gurugram, HR 122002',
      phone: '+91 98110 45102',
      email: 'gurugram@stemkrit.com',
      labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
      studentsCount: 2890,
      centerHead: 'Prof. Ananya Iyer',
      image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    },
    {
      city: 'Delhi',
      state: 'Delhi NCR',
      address: '18, Rajendra Place, Knowledge Park, New Delhi 110008',
      phone: '+91 98110 45103',
      email: 'delhi@stemkrit.com',
      labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
      studentsCount: 3920,
      centerHead: 'Er. Rajeshwar Kapoor',
      image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
    },
    {
      city: 'Lucknow',
      state: 'Uttar Pradesh',
      address: 'Cyber Heights, Vibhuti Khand, Gomti Nagar, Lucknow, UP 226010',
      phone: '+91 98110 45104',
      email: 'lucknow@stemkrit.com',
      labsAvailable: ['ATL Lab', 'ICT Lab', 'STEAM Lab'],
      studentsCount: 2220,
      centerHead: 'Ms. Priya Deshmukh',
      image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80',
    },
  ]);

  await Lab.insertMany([
    {
      name: 'ATL Lab',
      subtitle: 'Atal Tinkering Lab',
      type: 'ATL',
      description:
        'Hands-on innovation workspace equipped with 3D printers, robotics workbenches, IoT kits, and rapid prototyping tools aligned with NITI Aayog ATL standards.',
      equipment: ['3D Printers (FDM)', 'Arduino & Raspberry Pi Stations', 'Soldering & PCB Workbench', 'Laser Cutter'],
      capacity: 40,
      centers: ['Noida', 'Gurugram', 'Delhi', 'Lucknow'],
      image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'ICT Lab',
      subtitle: 'Digital Learning',
      type: 'ICT',
      description:
        'High-speed computing and software engineering lab featuring modern workstations, AI/ML sandboxes, and interactive smart boards for coding mastery.',
      equipment: ['40 High-Spec Coding Workstations', 'Interactive 4K Smart Board', 'Cloud AI Sandbox', 'Gigabit Fiber'],
      capacity: 45,
      centers: ['Noida', 'Gurugram', 'Delhi', 'Lucknow'],
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'STEAM Lab',
      subtitle: 'Innovate & Create',
      type: 'STEAM',
      description:
        'Multidisciplinary Science, Technology, Engineering, Arts, and Mathematics studio encouraging collaborative design thinking and real-world problem solving.',
      equipment: ['Drone & Aeromodelling Bay', 'Digital Design Tablets', 'Optics & Physics Apparatus', 'Modular Robotics Arena'],
      capacity: 35,
      centers: ['Noida', 'Gurugram', 'Delhi', 'Lucknow'],
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    },
  ]);

  const courses = await Course.insertMany([
    {
      title: 'React JS Complete Course',
      slug: 'react-js-complete-course',
      subtitle: 'Master Modern Frontend with React 18, Hooks, Context & Next.js',
      description:
        'Build production-grade web applications from scratch. Covers React fundamentals, custom hooks, state management, Tailwind CSS, REST APIs, and deployment.',
      category: 'Web Development',
      level: 'Beginner',
      price: 499,
      originalPrice: 1999,
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Arjun Verma',
      instructorTitle: 'Lead Full-Stack Mentor',
      duration: '10 Weeks',
      rating: 4.9,
      enrollmentsCount: 12500,
      isFeatured: true,
      highlights: ['24 HD Video Lectures', '5 Real-World Projects', 'Certificate of Completion', 'Mentor Q&A Support'],
      modules: [
        {
          title: 'Module 1: React Fundamentals & JSX',
          lessons: [
            { title: 'Introduction to React & Virtual DOM', duration: '12:40', videoUrl: SAMPLE_VIDEOS[0], isFreePreview: true },
            { title: 'Components, Props & JSX Deep Dive', duration: '18:15', videoUrl: SAMPLE_VIDEOS[1] },
          ],
        },
        {
          title: 'Module 2: Hooks & State Management',
          lessons: [
            { title: 'Mastering useState & useEffect', duration: '21:10', videoUrl: SAMPLE_VIDEOS[2] },
            { title: 'Building a Full MERN E-Commerce UI', duration: '26:45', videoUrl: SAMPLE_VIDEOS[3] },
          ],
        },
      ],
    },
    {
      title: 'Python for Beginners',
      slug: 'python-for-beginners',
      subtitle: 'Learn Python Programming, Automation & Data Foundations',
      description:
        'A hands-on introduction to Python for students and aspiring engineers. Learn variables, loops, functions, OOP, file handling, and mini-projects.',
      category: 'Data Science',
      level: 'Beginner',
      price: 799,
      originalPrice: 2499,
      thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Dr. Vikram Mehta',
      instructorTitle: 'Data Science Director',
      duration: '8 Weeks',
      rating: 4.8,
      enrollmentsCount: 8400,
      isFeatured: true,
      highlights: ['20 HD Video Lectures', '10 Coding Challenges', 'Jupyter Notebooks Included', 'Verified Certificate'],
      modules: [
        {
          title: 'Module 1: Python Basics',
          lessons: [
            { title: 'Setting Up Python & First Script', duration: '10:30', videoUrl: SAMPLE_VIDEOS[0], isFreePreview: true },
            { title: 'Control Flow, Loops & Functions', duration: '19:20', videoUrl: SAMPLE_VIDEOS[1] },
          ],
        },
        {
          title: 'Module 2: Data Structures & Projects',
          lessons: [
            { title: 'Lists, Dictionaries & File I/O', duration: '16:50', videoUrl: SAMPLE_VIDEOS[2] },
            { title: 'Building an Automated Quiz App', duration: '22:10', videoUrl: SAMPLE_VIDEOS[3] },
          ],
        },
      ],
    },
    {
      title: 'Robotics & Arduino Mastery',
      slug: 'robotics-arduino-mastery',
      subtitle: 'Design, Wire & Program Autonomous Robots in Our ATL Lab',
      description:
        'Go from blinking an LED to building Bluetooth-controlled rovers and obstacle-avoiding robots using Arduino Uno, ultrasonic sensors, and motor drivers.',
      category: 'Robotics & IoT',
      level: 'Beginner',
      price: 1299,
      originalPrice: 2999,
      thumbnail: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Er. Rajeshwar Kapoor',
      instructorTitle: 'ATL Robotics Lead',
      duration: '12 Weeks',
      rating: 4.9,
      enrollmentsCount: 6200,
      isFeatured: true,
      highlights: ['ATL Lab Guided Sessions', 'Circuit Simulation Files', 'Hardware Kit Compatible', 'Competition Prep'],
      modules: [
        {
          title: 'Module 1: Electronics & Arduino',
          lessons: [
            { title: 'Understanding Breadboards & Sensors', duration: '14:20', videoUrl: SAMPLE_VIDEOS[0], isFreePreview: true },
            { title: 'Programming Ultrasonic & IR Sensors', duration: '20:40', videoUrl: SAMPLE_VIDEOS[1] },
          ],
        },
      ],
    },
    {
      title: 'AI & Machine Learning Bootcamp',
      slug: 'ai-machine-learning-bootcamp',
      subtitle: 'Build Neural Networks, Computer Vision & GenAI Projects',
      description:
        'Learn supervised & unsupervised learning, scikit-learn, TensorFlow basics, and build real-time image classification models.',
      category: 'AI & Machine Learning',
      level: 'Intermediate',
      price: 1499,
      originalPrice: 3999,
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Prof. Ananya Iyer',
      instructorTitle: 'AI Research Mentor',
      duration: '10 Weeks',
      rating: 4.9,
      enrollmentsCount: 5100,
      isFeatured: true,
      highlights: ['Real AI Capstone Project', 'Python & Colab Labs', 'Industry Case Studies', 'Certificate Included'],
      modules: [
        {
          title: 'Module 1: Foundations of AI',
          lessons: [
            { title: 'How Machines Learn: Intuition & Math', duration: '15:10', videoUrl: SAMPLE_VIDEOS[2], isFreePreview: true },
            { title: 'Linear Regression & Classification', duration: '24:00', videoUrl: SAMPLE_VIDEOS[3] },
          ],
        },
      ],
    },
    {
      title: 'Digital Marketing & Growth Strategy',
      slug: 'digital-marketing-growth-strategy',
      subtitle: 'Master SEO, Social Media, Performance Ads & Analytics',
      description:
        'Complete practical guide to digital branding, Google Ads, Meta Ads, content strategy, and conversion optimization for modern creators and startups.',
      category: 'Digital Marketing',
      level: 'Beginner',
      price: 699,
      originalPrice: 1799,
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Ms. Priya Deshmukh',
      instructorTitle: 'Growth & Marketing Lead',
      duration: '6 Weeks',
      rating: 4.7,
      enrollmentsCount: 4300,
      isFeatured: true,
      highlights: ['Live Campaign Walkthroughs', 'SEO Audit Templates', 'Analytics Mastery', 'Verified Certificate'],
      modules: [
        {
          title: 'Module 1: Digital Strategy & SEO',
          lessons: [
            { title: 'Keyword Research & On-Page SEO', duration: '14:45', videoUrl: SAMPLE_VIDEOS[0], isFreePreview: true },
            { title: 'Running High-ROI Ad Campaigns', duration: '18:30', videoUrl: SAMPLE_VIDEOS[1] },
          ],
        },
      ],
    },
    {
      title: 'Full-Stack MERN Development',
      slug: 'full-stack-mern-development',
      subtitle: 'MongoDB, Express, React & Node.js Production Architecture',
      description:
        'Build scalable full-stack web apps with JWT authentication, REST APIs, MongoDB aggregations, and Razorpay payment integration.',
      category: 'Web Development',
      level: 'Intermediate',
      price: 1599,
      originalPrice: 3999,
      thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Arjun Verma',
      instructorTitle: 'Lead Full-Stack Mentor',
      duration: '14 Weeks',
      rating: 4.9,
      enrollmentsCount: 7300,
      isFeatured: false,
      highlights: ['Complete LMS + Store Project', 'JWT & Security Best Practices', 'Deployment Guide', 'Certificate'],
      modules: [
        {
          title: 'Module 1: Backend with Node & MongoDB',
          lessons: [
            { title: 'REST API Design with Express', duration: '19:15', videoUrl: SAMPLE_VIDEOS[0], isFreePreview: true },
            { title: 'Mongoose Schemas & JWT Auth', duration: '23:40', videoUrl: SAMPLE_VIDEOS[1] },
          ],
        },
      ],
    },
    {
      title: 'ESP32 Smart IoT & Cloud Systems',
      slug: 'esp32-smart-iot-cloud-systems',
      subtitle: 'Connect Sensors to the Cloud with MQTT, Wi-Fi & Dashboards',
      description:
        'Create smart home automation, weather stations, and remote telemetry dashboards using ESP32 microcontrollers.',
      category: 'Robotics & IoT',
      level: 'Intermediate',
      price: 999,
      originalPrice: 2299,
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Er. Rajeshwar Kapoor',
      instructorTitle: 'ATL Robotics Lead',
      duration: '8 Weeks',
      rating: 4.8,
      enrollmentsCount: 3800,
      isFeatured: false,
      highlights: ['Cloud Telemetry Lab', 'ESP32 Firmware Templates', 'Mobile App Control', 'Certificate'],
      modules: [
        {
          title: 'Module 1: IoT Architecture',
          lessons: [
            { title: 'ESP32 Pinout & Wi-Fi Setup', duration: '13:10', videoUrl: SAMPLE_VIDEOS[2], isFreePreview: true },
          ],
        },
      ],
    },
    {
      title: 'Data Science & Visualization with Python',
      slug: 'data-science-visualization-python',
      subtitle: 'NumPy, Pandas, Matplotlib & Exploratory Data Analysis',
      description:
        'Turn raw datasets into actionable insights and executive dashboards using Python’s premier data science libraries.',
      category: 'Data Science',
      level: 'Intermediate',
      price: 1199,
      originalPrice: 2799,
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      instructorName: 'Dr. Vikram Mehta',
      instructorTitle: 'Data Science Director',
      duration: '10 Weeks',
      rating: 4.8,
      enrollmentsCount: 4900,
      isFeatured: false,
      highlights: ['Real Kaggle Datasets', 'Interactive Visualizations', 'Portfolio Projects', 'Certificate'],
      modules: [
        {
          title: 'Module 1: Data Wrangling',
          lessons: [
            { title: 'DataFrames with Pandas', duration: '17:30', videoUrl: SAMPLE_VIDEOS[3], isFreePreview: true },
          ],
        },
      ],
    },
  ]);

  const productImages = {
    'Robotics Kits': 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=600&q=80',
    'Microcontrollers & IoT': 'https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&w=600&q=80',
    'Drones & Aeromodelling': 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=600&q=80',
    '3D Printing & Prototyping': 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
    'AI & Coding Books': 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80',
    'Science & STEM Kits': 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80',
    'Sensors & Modules': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    'Lab Equipment': 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80',
  };

  const productsData = PRODUCT_NAMES.map(([name, category, price, originalPrice, badge], idx) => ({
    name,
    sku: `STM-${String(1001 + idx)}`,
    category,
    price,
    originalPrice,
    stock: 15 + ((idx * 7) % 45),
    rating: Number((4.5 + (idx % 5) * 0.1).toFixed(1)),
    image: productImages[category],
    description: `${name} — Engineered for hands-on STEAM learning, ATL Tinkering Labs, and student innovation projects. Includes step-by-step manual and online support.`,
    badge,
    isFeatured: idx < 8,
  }));

  const products = await Product.insertMany(productsData);

  const reactCourse = courses[0];
  const pythonCourse = courses[1];
  const roboticsCourse = courses[2];

  const reactLessonIds = reactCourse.modules.flatMap((m) => m.lessons.map((l) => l._id.toString()));
  const pythonLessonIds = pythonCourse.modules.flatMap((m) => m.lessons.map((l) => l._id.toString()));

  const adminUser = await User.create({
    name: 'Admin',
    email: 'admin@stemkrit.com',
    password: adminPass,
    role: 'admin',
    phone: '+91 98110 45000',
    center: 'Noida',
    bio: 'STEMkrit Academy Administrator',
  });

  const demoStudent = await User.create({
    name: 'Aarav Sharma',
    email: 'student@stemkrit.com',
    password: studentPass,
    role: 'student',
    phone: '+91 98765 43210',
    center: 'Noida',
    bio: 'Passionate about Robotics, React & AI.',
    enrolledCourses: [
      {
        course: reactCourse._id,
        completedLessons: reactLessonIds.slice(0, 3),
        progress: 75,
      },
      {
        course: pythonCourse._id,
        completedLessons: pythonLessonIds.slice(0, 2),
        progress: 50,
      },
    ],
    wishlist: [roboticsCourse._id, courses[3]._id],
  });

  const student2 = await User.create({
    name: 'Riya Sharma',
    email: 'riya@stemkrit.com',
    password: studentPass,
    role: 'student',
    phone: '+91 98765 11223',
    center: 'Gurugram',
    enrolledCourses: [{ course: reactCourse._id, completedLessons: reactLessonIds, progress: 100 }],
  });

  await User.insertMany([
    {
      name: 'Aman Kumar',
      email: 'aman@stemkrit.com',
      password: studentPass,
      role: 'student',
      center: 'Delhi',
    },
    {
      name: 'Sneha Verma',
      email: 'sneha@stemkrit.com',
      password: studentPass,
      role: 'student',
      center: 'Lucknow',
    },
    {
      name: 'Dr. Vikram Mehta',
      email: 'vikram.mentor@stemkrit.com',
      password: studentPass,
      role: 'instructor',
      center: 'Noida',
      specialty: 'Data Science & Python',
    },
    {
      name: 'Prof. Ananya Iyer',
      email: 'ananya.mentor@stemkrit.com',
      password: studentPass,
      role: 'instructor',
      center: 'Gurugram',
      specialty: 'AI & Machine Learning',
    },
    {
      name: 'Er. Rajeshwar Kapoor',
      email: 'rajeshwar.mentor@stemkrit.com',
      password: studentPass,
      role: 'instructor',
      center: 'Delhi',
      specialty: 'ATL Robotics & IoT',
    },
  ]);

  await Order.insertMany([
    {
      orderNumber: 'ORD-849201',
      user: student2._id,
      customerName: 'Riya Sharma',
      customerEmail: 'riya@stemkrit.com',
      items: [{ itemType: 'course', itemId: reactCourse._id, title: 'Video Course - React Basics', price: 499, quantity: 1 }],
      totalAmount: 499,
      paymentStatus: 'paid',
      orderStatus: 'completed',
      razorpayPaymentId: 'pay_rzp_991821',
    },
    {
      orderNumber: 'ORD-849202',
      user: demoStudent._id,
      customerName: 'Aman Kumar',
      customerEmail: 'aman@stemkrit.com',
      items: [{ itemType: 'product', itemId: products[0]._id, title: 'Robotics Kit', price: 1999, quantity: 1 }],
      totalAmount: 1999,
      paymentStatus: 'paid',
      orderStatus: 'shipped',
      razorpayPaymentId: 'pay_rzp_991822',
    },
    {
      orderNumber: 'ORD-849203',
      user: demoStudent._id,
      customerName: 'Sneha Verma',
      customerEmail: 'sneha@stemkrit.com',
      items: [{ itemType: 'course', itemId: pythonCourse._id, title: 'Data Science Course', price: 799, quantity: 1 }],
      totalAmount: 799,
      paymentStatus: 'paid',
      orderStatus: 'completed',
      razorpayPaymentId: 'pay_rzp_991823',
    },
  ]);

  await Certificate.insertMany([
    {
      certificateId: 'CERT-STM-202601',
      student: demoStudent._id,
      studentName: demoStudent.name,
      course: courses[4]._id,
      courseTitle: 'Digital Marketing & Growth Strategy',
      grade: 'A+',
    },
    {
      certificateId: 'CERT-STM-202602',
      student: student2._id,
      studentName: student2.name,
      course: reactCourse._id,
      courseTitle: reactCourse.title,
      grade: 'A+',
    },
  ]);

  await Enquiry.insertMany([
    {
      name: 'Aarav Sharma',
      email: demoStudent.email,
      type: 'support',
      center: 'Noida',
      subject: 'ATL Lab Weekend Slot Request',
      message: 'Hi team, I would like to book the Saturday 11 AM robotics workbench at the Noida center.',
      status: 'open',
      user: demoStudent._id,
    },
    {
      name: 'Karan Malhotra',
      email: 'karan@example.com',
      phone: '+91 99100 22334',
      type: 'registration',
      center: 'Gurugram',
      subject: 'ATL Lab School Partnership',
      message: 'Looking to enroll 30 students from Grade 8-10 for the Robotics & AI workshop.',
      status: 'open',
    },
  ]);

    console.log(
      `Seeded: ${locations.length} locations, 3 labs, ${courses.length} courses, ${products.length} store products, admin (${adminUser.email}), student (${demoStudent.email})`
    );
  }

  await seedGMeetAndExams();
  await seedCommunityData();
  await seedAdmissionsAndFees();
  await seedExtendedPlatformData();
  await seedERPAndHRData();
}

async function seedGMeetAndExams() {
  const existingClasses = await LiveClass.countDocuments();
  if (existingClasses === 0) {
    const now = Date.now();
    await LiveClass.insertMany([
      {
        title: 'Live React 18 Hooks & MERN Project Workshop',
        courseTitle: 'React JS Complete Course',
        category: 'Web Development',
        instructorName: 'Arjun Verma',
        meetLink: 'https://meet.jit.si/STEMkrit-React-Live-Workshop',
        scheduledAt: new Date(now + 15 * 60 * 1000),
        durationMinutes: 60,
        batchName: 'MERN Pro Batch',
        center: 'Online (All Centers)',
        description: 'Interactive Google Meet live coding session covering React state patterns and API integration.',
        status: 'live',
      },
      {
        title: 'Arduino Ultrasonic Robot Wiring & Code Walkthrough',
        courseTitle: 'Robotics & Arduino Mastery',
        category: 'Robotics & IoT',
        instructorName: 'Er. Rajeshwar Kapoor',
        meetLink: 'https://meet.jit.si/STEMkrit-Arduino-Robotics-Lab',
        scheduledAt: new Date(now + 24 * 60 * 60 * 1000),
        durationMinutes: 75,
        batchName: 'ATL Tinkerers',
        center: 'Noida & Online',
        description: 'Live Google Meet hardware demonstration directly from the Noida ATL Lab.',
        status: 'scheduled',
      },
      {
        title: 'Python Data Science & Neural Networks Doubt Session',
        courseTitle: 'AI & Machine Learning Bootcamp',
        category: 'AI & Machine Learning',
        instructorName: 'Prof. Ananya Iyer',
        meetLink: 'https://meet.jit.si/STEMkrit-Python-AIML-Session',
        scheduledAt: new Date(now + 48 * 60 * 60 * 1000),
        durationMinutes: 60,
        batchName: 'AI Scholars',
        center: 'Gurugram & Online',
        description: 'Bring your Python & ML model questions for a live mentor Q&A on Google Meet.',
        status: 'scheduled',
      },
    ]);
  }

  const existingSeries = await TestSeries.countDocuments();
  if (existingSeries === 0) {
    const seriesDocs = await TestSeries.insertMany([
      {
        title: 'Full-Stack React & MERN Assessment Series',
        category: 'Web Development',
        difficulty: 'Intermediate',
        description: 'Timed mock tests covering React 18, Hooks, JavaScript ES6+, Node.js, Express, and MongoDB.',
        price: 0,
      },
      {
        title: 'Python, AI & Robotics Olympiad Test Series',
        category: 'Robotics & IoT',
        difficulty: 'Beginner',
        description: 'Practice question papers for ATL Tinkering, Arduino sensors, Python fundamentals, and AI concepts.',
        price: 0,
      },
    ]);

    const papers = await QuestionPaper.insertMany([
      {
        title: 'React JS & JavaScript Fundamentals Paper 1',
        testSeries: seriesDocs[0]._id,
        subject: 'Web Development',
        durationMinutes: 20,
        passingPercentage: 50,
        questions: [
          {
            questionText: 'Which React hook is used to perform side effects such as API fetching?',
            options: ['useState', 'useEffect', 'useMemo', 'useRef'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: 'useEffect runs side effects after render, making it ideal for API calls and subscriptions.',
          },
          {
            questionText: 'What does JSX compile down to in React?',
            options: ['HTML templates', 'React.createElement() calls', 'JSON objects', 'WebAssembly'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: 'Babel transforms JSX syntax into React.createElement() function calls.',
          },
          {
            questionText: 'Which HTTP status code indicates a resource was successfully created?',
            options: ['200', '201', '401', '404'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: '201 Created indicates that the request succeeded and led to the creation of a resource.',
          },
          {
            questionText: 'In MongoDB/Mongoose, which method retrieves all matching documents?',
            options: ['Model.find()', 'Model.getOne()', 'Model.selectAll()', 'Model.fetch()'],
            correctOptionIndex: 0,
            marks: 4,
            explanation: 'Model.find() queries and returns an array of all matching MongoDB documents.',
          },
          {
            questionText: 'Which CSS utility framework is used in STEMkrit for rapid responsive styling?',
            options: ['Bootstrap', 'Tailwind CSS', 'Foundation', 'Bulma'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: 'Tailwind CSS provides utility-first classes for building custom responsive interfaces.',
          },
        ],
      },
      {
        title: 'Robotics, Arduino & Python STEAM Mock Paper',
        testSeries: seriesDocs[1]._id,
        subject: 'Robotics & AI',
        durationMinutes: 25,
        passingPercentage: 40,
        questions: [
          {
            questionText: 'Which sensor is commonly used for obstacle distance measurement in Arduino robots?',
            options: ['HC-SR04 Ultrasonic Sensor', 'DHT11 Humidity Sensor', 'LDR Photoresistor', 'Potentiometer'],
            correctOptionIndex: 0,
            marks: 4,
            explanation: 'HC-SR04 uses ultrasonic sound waves to measure distance accurately.',
          },
          {
            questionText: 'What does ATL stand for in STEMkrit ATL Labs?',
            options: ['Advanced Tech Lab', 'Atal Tinkering Lab', 'Automated Testing Lab', 'Applied Theory Lab'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: 'ATL stands for Atal Tinkering Lab, fostering innovation and hands-on prototyping.',
          },
          {
            questionText: 'In Python, which keyword defines a function?',
            options: ['func', 'function', 'def', 'lambda_def'],
            correctOptionIndex: 2,
            marks: 4,
            explanation: 'The def keyword is used to declare functions in Python.',
          },
          {
            questionText: 'Which microcontroller has built-in Wi-Fi and Bluetooth for IoT projects?',
            options: ['ATmega328P', 'ESP32', '8051', 'PIC16F877A'],
            correctOptionIndex: 1,
            marks: 4,
            explanation: 'ESP32 features integrated dual-mode Wi-Fi and Bluetooth ideal for IoT.',
          },
        ],
      },
    ]);

    const demoStudent = await User.findOne({ email: 'student@stemkrit.com' });
    if (demoStudent && (await ExamAttempt.countDocuments()) === 0) {
      await ExamAttempt.create({
        student: demoStudent._id,
        studentName: demoStudent.name,
        studentEmail: demoStudent.email,
        questionPaper: papers[0]._id,
        paperTitle: papers[0].title,
        testSeriesTitle: seriesDocs[0].title,
        answers: [
          { questionIndex: 0, selectedOptionIndex: 1, isCorrect: true, marksAwarded: 4 },
          { questionIndex: 1, selectedOptionIndex: 1, isCorrect: true, marksAwarded: 4 },
          { questionIndex: 2, selectedOptionIndex: 1, isCorrect: true, marksAwarded: 4 },
          { questionIndex: 3, selectedOptionIndex: 0, isCorrect: true, marksAwarded: 4 },
          { questionIndex: 4, selectedOptionIndex: 0, isCorrect: false, marksAwarded: 0 },
        ],
        score: 16,
        totalMarks: 20,
        percentage: 80,
        passed: true,
        timeTakenSeconds: 420,
      });
    }
  }
}

async function seedCommunityData() {
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
        name: 'Riya Sharma',
        role: 'B.Tech CS Student • Placed at TCS Digital',
        center: 'Gurugram',
        courseTaken: 'React JS Complete Course',
        rating: 5,
        quote:
          'STEMkrit transformed how I learn coding. The hands-on MERN projects, live Google Meet doubt sessions, and instant test series feedback helped me ace my interviews.',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      },
      {
        name: 'Aarav Verma',
        role: 'National Robotics Olympiad Finalist',
        center: 'Noida',
        courseTaken: 'Robotics & Arduino Mastery',
        rating: 5,
        quote:
          'Building autonomous rovers inside the Noida ATL Lab with STEMkrit mentors was unforgettable. Every sensor and kit in their store works right out of the box.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      },
      {
        name: 'Sneha Nair',
        role: 'Junior Data Analyst',
        center: 'Delhi',
        courseTaken: 'Python for Beginners',
        rating: 5,
        quote:
          'The Coursera-style structured curriculum, timed mock question papers, and verified certificate gave me real proof of my Python & Data Science skills.',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
      },
      {
        name: 'Karan Malhotra',
        role: 'AI Enthusiast & School Topper',
        center: 'Lucknow',
        courseTaken: 'AI & Machine Learning Bootcamp',
        rating: 5,
        quote:
          'My favorite part is the live mentor support and the Q&A discussion board. Whenever I got stuck, instructors replied in minutes!',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      },
    ]);
  }

  const demoStudent = await User.findOne({ email: 'student@stemkrit.com' });
  const firstCourse = await Course.findOne({ slug: 'react-js-complete-course' });
  if (demoStudent && firstCourse) {
    if ((await Review.countDocuments()) === 0) {
      await Review.insertMany([
        {
          course: firstCourse._id,
          user: demoStudent._id,
          userName: 'Aarav Sharma',
          rating: 5,
          comment: 'Best React course I have ever taken! Every hook is explained with real MERN examples.',
        },
        {
          course: firstCourse._id,
          user: demoStudent._id,
          userName: 'Riya Sharma',
          rating: 5,
          comment: 'Loved the live Google Meet project walkthroughs and the verified certificate.',
        },
      ]);
    }
    if ((await Discussion.countDocuments()) === 0) {
      await Discussion.create({
        course: firstCourse._id,
        user: demoStudent._id,
        userName: 'Aarav Sharma',
        userRole: 'student',
        question: 'When should we use useEffect vs useMemo for derived state calculations?',
        replies: [
          {
            userName: 'Arjun Verma',
            userRole: 'instructor',
            text: 'Great question! Use useMemo for expensive pure calculations during render, and useEffect only for synchronizing with external systems like APIs or timers.',
          },
        ],
      });
    }
  }
}

async function seedAdmissionsAndFees() {
  if ((await Admission.countDocuments()) > 0) return;

  const demoStudent = await User.findOne({ email: 'student@stemkrit.com' });

  const adm1 = await Admission.create({
    admissionNumber: 'ADM-2026-1001',
    studentName: 'Aarav Sharma',
    email: 'student@stemkrit.com',
    phone: '+91 98765 43210',
    parentName: 'Rajesh Sharma',
    parentPhone: '+91 98765 43211',
    center: 'Noida',
    program: 'Full-Stack MERN Development',
    batch: 'Evening Batch',
    address: 'Sector 62, Noida, UP',
    totalFee: 18000,
    discount: 2000,
    paidAmount: 10000,
    dueAmount: 6000,
    feeStatus: 'partial',
    status: 'enrolled',
    studentUser: demoStudent?._id,
  });

  const adm2 = await Admission.create({
    admissionNumber: 'ADM-2026-1002',
    studentName: 'Priya Singh',
    email: 'priya.singh@example.com',
    phone: '+91 98112 33445',
    parentName: 'Suresh Singh',
    parentPhone: '+91 98112 33446',
    center: 'Gurugram',
    program: 'Robotics & Arduino Mastery',
    batch: 'Weekend Batch',
    address: 'DLF Phase 2, Gurugram, HR',
    totalFee: 15000,
    discount: 0,
    paidAmount: 15000,
    dueAmount: 0,
    feeStatus: 'paid',
    status: 'enrolled',
  });

  const adm3 = await Admission.create({
    admissionNumber: 'ADM-2026-1003',
    studentName: 'Rohan Patel',
    email: 'rohan.patel@example.com',
    phone: '+91 99100 55667',
    parentName: 'Mahesh Patel',
    parentPhone: '+91 99100 55668',
    center: 'Delhi',
    program: 'AI & Machine Learning Bootcamp',
    batch: 'Online Live',
    address: 'Rajendra Place, New Delhi',
    totalFee: 20000,
    discount: 0,
    paidAmount: 0,
    dueAmount: 20000,
    feeStatus: 'unpaid',
    status: 'pending',
    notes: 'Requested scholarship review',
  });

  await FeePayment.insertMany([
    {
      receiptNumber: 'RCP-2026-1001',
      admission: adm1._id,
      admissionNumber: adm1.admissionNumber,
      studentName: adm1.studentName,
      studentEmail: adm1.email,
      center: adm1.center,
      program: adm1.program,
      amount: 6000,
      paymentMode: 'UPI',
      installmentLabel: 'Admission Fee',
      transactionRef: 'UPI-984512001',
      remarks: 'First installment paid via UPI',
    },
    {
      receiptNumber: 'RCP-2026-1002',
      admission: adm1._id,
      admissionNumber: adm1.admissionNumber,
      studentName: adm1.studentName,
      studentEmail: adm1.email,
      center: adm1.center,
      program: adm1.program,
      amount: 4000,
      paymentMode: 'Card',
      installmentLabel: 'Installment 2',
      transactionRef: 'CARD-771230',
      remarks: 'Second installment received',
    },
    {
      receiptNumber: 'RCP-2026-1003',
      admission: adm2._id,
      admissionNumber: adm2.admissionNumber,
      studentName: adm2.studentName,
      studentEmail: adm2.email,
      center: adm2.center,
      program: adm2.program,
      amount: 15000,
      paymentMode: 'Bank Transfer',
      installmentLabel: 'Full Fee',
      transactionRef: 'NEFT-4409128',
      remarks: 'Annual fee paid in full',
    },
  ]);
}

async function seedExtendedPlatformData() {
  if ((await SiteSettings.countDocuments()) === 0) {
    await SiteSettings.create({ key: 'default' });
  }

  if ((await Coupon.countDocuments()) === 0) {
    await Coupon.insertMany([
      { code: 'STEM20', description: '20% OFF on Courses & STEAM Kits', discountPercent: 20, maxDiscount: 1500, minAmount: 499 },
      { code: 'ROBOTICS15', description: '15% OFF on Robotics & ATL Hardware Kits', discountPercent: 15, maxDiscount: 1000, minAmount: 999 },
    ]);
  }

  if ((await Event.countDocuments()) === 0) {
    const day = 86400000;
    await Event.insertMany([
      {
        title: 'National Robotics & Drone Hackathon 2026',
        type: 'Hackathon',
        description: '48-hour hands-on innovation challenge building autonomous rovers, IoT prototypes, and smart city solutions.',
        date: new Date(Date.now() + 10 * day),
        timeLabel: '9:30 AM - 5:30 PM',
        center: 'Noida',
        price: 0,
        seats: 80,
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
        status: 'upcoming',
      },
      {
        title: 'AI & Generative Coding Weekend Workshop',
        type: 'Workshop',
        description: 'Build your own Python AI chatbot and computer vision detector in a guided mentor workshop.',
        date: new Date(Date.now() + 18 * day),
        timeLabel: '10:30 AM - 2:00 PM',
        center: 'Gurugram',
        price: 299,
        seats: 50,
        image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80',
        status: 'upcoming',
      },
      {
        title: '3D Printing & Rapid Prototyping Open House',
        type: 'Seminar',
        description: 'Experience FDM 3D printers, laser cutters, and Arduino stations inside our ATL Lab.',
        date: new Date(Date.now() - 12 * day),
        timeLabel: '11:00 AM - 3:00 PM',
        center: 'Delhi',
        price: 0,
        seats: 60,
        image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80',
        status: 'completed',
      },
    ]);
  }

  if ((await BlogPost.countDocuments()) === 0) {
    await BlogPost.insertMany([
      {
        title: 'How Atal Tinkering Labs (ATL) Are Transforming School Education in India',
        slug: 'how-atl-labs-transform-school-education',
        excerpt: 'Hands-on robotics, 3D printing, and design thinking prepare students for 21st-century engineering careers.',
        content:
          'Atal Tinkering Labs (ATL) shift classrooms from passive memorization to active invention. At STEMkrit centers across Noida, Gurugram, Delhi, and Lucknow, students experiment with Arduino, ESP32, sensors, and 3D printers every week—building real prototypes that solve local community challenges.',
        category: 'ATL & STEAM Labs',
        author: 'Dr. Vikram Mehta',
        tags: ['ATL Lab', 'Robotics', 'NEP 2020'],
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
      },
      {
        title: 'Top 5 Beginner AI & Robotics Projects Every Student Should Build in 2026',
        slug: 'top-5-ai-robotics-projects-2026',
        excerpt: 'From ultrasonic obstacle-avoiding rovers to smart irrigation IoT monitors and Python voice assistants.',
        content:
          'Starting your STEAM journey does not require expensive equipment. Begin with an Arduino obstacle-avoiding car, upgrade to an ESP32 Wi-Fi weather station, train a simple Python image classifier, and showcase your build in the STEMkrit Student Project Showcase.',
        category: 'AI & Robotics',
        author: 'Prof. Ananya Iyer',
        tags: ['AI', 'Arduino', 'Projects'],
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
      },
      {
        title: 'Why MERN Stack Remains the #1 Career Path for Young Web Developers',
        slug: 'mern-stack-career-roadmap-2026',
        excerpt: 'React, Node.js, Express, and MongoDB let you build complete full-stack web apps using one language: JavaScript.',
        content:
          'Companies love engineers who understand both polished frontend UX and scalable cloud APIs. With MongoDB Atlas, Express REST APIs, React 18, and Tailwind CSS, STEMkrit learners ship real SaaS dashboards, LMS platforms, and e-commerce stores.',
        category: 'Web Development',
        author: 'Arjun Verma',
        tags: ['MERN', 'React', 'Careers'],
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
      },
    ]);
  }

  if ((await Career.countDocuments()) === 0) {
    await Career.insertMany([
      {
        title: 'Robotics & ATL Lab Trainer',
        department: 'ATL & Hardware Labs',
        location: 'Noida',
        type: 'Full-Time',
        salaryRange: '₹4.5L - ₹7.5L PA',
        description: 'Lead hands-on Arduino, ESP32, 3D printing, and robotics classes for school & college learners.',
        requirements: ['B.Tech / Diploma in ECE, ME, or Robotics', 'Hands-on Arduino & IoT experience', 'Strong mentoring passion'],
      },
      {
        title: 'Full-Stack MERN Instructor',
        department: 'Coding & LMS',
        location: 'Gurugram / Remote',
        type: 'Full-Time',
        salaryRange: '₹6L - ₹12L PA',
        description: 'Teach React, Node.js, Express, and MongoDB through live Google Meet workshops and real projects.',
        requirements: ['2+ years MERN stack experience', 'Portfolio of deployed apps', 'Clear communication skills'],
      },
    ]);
  }

  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany([
      { title: 'Noida ATL Robotics Workbench', category: 'ATL Labs', mediaType: 'image', center: 'Noida', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80', caption: 'Students prototyping autonomous rovers' },
      { title: 'AI Coding Bootcamp', category: 'Workshops', mediaType: 'image', center: 'Gurugram', url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80', caption: 'Collaborative weekend workshop' },
      { title: 'ICT Digital Classroom', category: 'Campus', mediaType: 'image', center: 'Delhi', url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80', caption: 'High-spec coding lab' },
      { title: '3D Printing Studio', category: 'ATL Labs', mediaType: 'image', center: 'Lucknow', url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80', caption: 'Rapid prototyping with PLA filaments' },
    ]);
  }

  if ((await ProjectShowcase.countDocuments()) === 0) {
    await ProjectShowcase.insertMany([
      {
        studentName: 'Aarav Sharma',
        center: 'Noida',
        title: 'Autonomous Obstacle Avoiding Mars Rover',
        category: 'Robotics & IoT',
        description: 'Arduino Uno + HC-SR04 ultrasonic sensor rover with L298N motor driver and Bluetooth override app.',
        image: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=800&q=80',
        likes: 42,
        status: 'approved',
      },
      {
        studentName: 'Riya Sharma',
        center: 'Gurugram',
        title: 'AI Smart Plant Irrigation Monitor',
        category: 'AI & Machine Learning',
        description: 'ESP32 soil moisture telemetry dashboard sending instant watering alerts.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
        likes: 36,
        status: 'approved',
      },
      {
        studentName: 'Aman Kumar',
        center: 'Delhi',
        title: 'Real-Time MERN Quiz & Exam Portal',
        category: 'Web Development',
        description: 'Full-stack timed assessment engine with instant scorecards and MongoDB analytics.',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
        likes: 29,
        status: 'approved',
      },
    ]);
  }

  if ((await Assignment.countDocuments()) === 0) {
    const reactCourse = await Course.findOne({ slug: 'react-js-complete-course' });
    const day = 86400000;
    await Assignment.insertMany([
      {
        title: 'Build a Responsive Todo & Notes App in React',
        course: reactCourse?._id,
        courseTitle: reactCourse?.title || 'React JS Complete Course',
        description: 'Create a functional React component using useState and useEffect with localStorage persistence and Tailwind styling.',
        dueDate: new Date(Date.now() + 7 * day),
        maxMarks: 100,
      },
      {
        title: 'Arduino Ultrasonic Distance Meter Circuit Report',
        courseTitle: 'Robotics & Arduino Mastery',
        description: 'Submit wiring diagram photo and Arduino sketch reading distance in cm on Serial Monitor.',
        dueDate: new Date(Date.now() + 12 * day),
        maxMarks: 50,
      },
    ]);
  }

  if ((await Notification.countDocuments()) === 0) {
    await Notification.insertMany([
      {
        roleScope: 'all',
        title: 'Welcome to STEMkrit 2026!',
        message: 'Use coupon code STEM20 for 20% OFF on courses and robotics kits. Check out our new AI Assistant & Virtual Classroom!',
        type: 'announcement',
        link: '/store',
      },
      {
        roleScope: 'student',
        title: 'New Live Class & Test Series Ready',
        message: 'Join the upcoming Google Meet workshop and test your skills in our timed examination portal.',
        type: 'live_class',
        link: '/student/live-classes',
      },
    ]);
  }
}

async function seedERPAndHRData() {
  const teacherPass = await bcrypt.hash('teacher123', 10);
  const staffPass = await bcrypt.hash('staff123', 10);

  let teacher = await User.findOne({ email: 'teacher@stemkrit.com' });
  if (!teacher) {
    teacher = await User.create({
      name: 'Amit Sharma',
      email: 'teacher@stemkrit.com',
      password: teacherPass,
      role: 'teacher',
      employeeId: 'TCH-1001',
      designation: 'Senior STEAM Teacher',
      department: 'Robotics & Coding',
      specialty: 'Robotics, React & Python',
      phone: '+91 98110 77801',
      center: 'Noida',
      basicSalary: 20000,
      hra: 3000,
      conveyance: 0,
      allowances: 2000,
      leaveBalance: 10,
    });
  }

  let staff = await User.findOne({ email: 'staff@stemkrit.com' });
  if (!staff) {
    staff = await User.create({
      name: 'Sneha Verma',
      email: 'staff@stemkrit.com',
      password: staffPass,
      role: 'staff',
      employeeId: 'STF-2001',
      designation: 'Lab Assistant & Coordinator',
      department: 'ATL Operations',
      phone: '+91 98110 77802',
      center: 'Noida',
      basicSalary: 14000,
      hra: 2000,
      conveyance: 1000,
      allowances: 1500,
      leaveBalance: 12,
    });
  }

  if ((await PayrollSlip.countDocuments()) === 0) {
    await PayrollSlip.insertMany([
      {
        slipNumber: 'PAY-202612-1001',
        employee: teacher._id,
        employeeName: 'Amit Sharma',
        employeeEmail: teacher.email,
        employeeId: 'TCH-1001',
        designation: 'Teacher',
        role: 'teacher',
        center: 'Noida',
        month: '2026-12',
        monthLabel: 'December 2026',
        basicSalary: 20000,
        hra: 3000,
        conveyance: 0,
        allowances: 2000,
        bonus: 0,
        leaveDeduction: 500,
        advanceDeduction: 0,
        loanDeduction: 0,
        taxDeduction: 0,
        grossEarnings: 25000,
        totalDeductions: 500,
        netSalary: 24500,
        paymentMode: 'Bank Transfer',
        paymentDate: new Date(),
        status: 'paid',
      },
      {
        slipNumber: 'PAY-202612-2001',
        employee: staff._id,
        employeeName: 'Sneha Verma',
        employeeEmail: staff.email,
        employeeId: 'STF-2001',
        designation: 'Lab Assistant & Coordinator',
        role: 'staff',
        center: 'Noida',
        month: '2026-12',
        monthLabel: 'December 2026',
        basicSalary: 14000,
        hra: 2000,
        conveyance: 1000,
        allowances: 1500,
        bonus: 500,
        leaveDeduction: 0,
        grossEarnings: 19000,
        totalDeductions: 0,
        netSalary: 19000,
        paymentMode: 'UPI',
        status: 'approved',
      },
    ]);
  }

  if ((await Attendance.countDocuments()) === 0) {
    const today = new Date().toISOString().slice(0, 10);
    const demoStudent = await User.findOne({ email: 'student@stemkrit.com' });
    await Attendance.insertMany([
      {
        user: demoStudent?._id,
        userName: 'Aarav Sharma',
        userEmail: 'student@stemkrit.com',
        role: 'student',
        subjectType: 'student',
        center: 'Noida',
        batch: 'Evening Batch',
        dateKey: today,
        status: 'present',
        checkIn: '09:12 AM',
        markedByName: 'Amit Sharma',
      },
      {
        user: teacher._id,
        userName: 'Amit Sharma',
        userEmail: teacher.email,
        role: 'teacher',
        subjectType: 'teacher',
        center: 'Noida',
        dateKey: today,
        status: 'present',
        checkIn: '09:05 AM',
        checkOut: '05:00 PM',
        workingHours: 7.9,
        method: 'self',
        markedByName: 'Amit Sharma',
      },
      {
        user: staff._id,
        userName: 'Sneha Verma',
        userEmail: staff.email,
        role: 'staff',
        subjectType: 'staff',
        center: 'Noida',
        dateKey: today,
        status: 'late',
        checkIn: '10:08 AM',
        method: 'self',
        markedByName: 'Sneha Verma',
      },
    ]);
  }

  if ((await LeaveRequest.countDocuments()) === 0) {
    await LeaveRequest.insertMany([
      {
        user: staff._id,
        userName: 'Sneha Verma',
        userEmail: staff.email,
        role: 'staff',
        center: 'Noida',
        leaveType: 'Casual',
        startDate: new Date(Date.now() + 3 * 86400000),
        endDate: new Date(Date.now() + 4 * 86400000),
        days: 2,
        reason: 'Family function out of town',
        status: 'pending',
      },
      {
        user: teacher._id,
        userName: 'Amit Sharma',
        userEmail: teacher.email,
        role: 'teacher',
        center: 'Noida',
        leaveType: 'Sick',
        startDate: new Date(Date.now() - 5 * 86400000),
        endDate: new Date(Date.now() - 5 * 86400000),
        days: 1,
        reason: 'Medical checkup',
        status: 'approved',
        reviewedBy: 'Admin',
      },
    ]);
  }

  if ((await StaffTask.countDocuments()) === 0) {
    await StaffTask.insertMany([
      {
        title: 'Prepare ATL Lab for Weekend Robotics Workshop',
        description: 'Check Arduino Uno kits, jumper wires, ultrasonic sensors & charging stations.',
        assignedTo: staff._id,
        assignedToName: 'Sneha Verma',
        center: 'Noida',
        priority: 'high',
        status: 'pending',
      },
      {
        title: 'Update Student Admission & Fee Ledger',
        description: 'Reconcile UPI payments received for December 2026 batch.',
        assignedTo: staff._id,
        assignedToName: 'Sneha Verma',
        center: 'Noida',
        priority: 'medium',
        status: 'in_progress',
      },
      {
        title: 'Verify Payroll Bank Details for New Mentors',
        description: 'Ensure HRA and conveyance allowances are updated before generating slips.',
        assignedToName: 'All Staff',
        center: 'Gurugram',
        priority: 'medium',
        status: 'completed',
      },
    ]);
  }

  if ((await Timetable.countDocuments()) === 0) {
    await Timetable.insertMany([
      { title: 'React JS Hooks Lab', subject: 'Web Development', teacherName: 'Amit Sharma', batch: 'Evening Batch', center: 'Noida', dayOfWeek: 'Mon', startTime: '05:00 PM', endTime: '06:30 PM', room: 'ICT Lab 1' },
      { title: 'Arduino Autonomous Rover', subject: 'Robotics & IoT', teacherName: 'Er. Rajeshwar Kapoor', batch: 'Weekend Batch', center: 'Noida', dayOfWeek: 'Sat', startTime: '10:00 AM', endTime: '12:00 PM', room: 'ATL Lab 2' },
      { title: 'Python Data Science Bootcamp', subject: 'Data Science', teacherName: 'Dr. Vikram Mehta', batch: 'Morning Batch', center: 'Gurugram', dayOfWeek: 'Wed', startTime: '11:00 AM', endTime: '12:30 PM', room: 'STEAM Studio' },
    ]);
  }

  if ((await Transport.countDocuments()) === 0) {
    await Transport.insertMany([
      { vehicleNumber: 'UP-16-ST-2026', routeName: 'Sector 18 → Sector 62 Campus', driverName: 'Ramesh Yadav', driverPhone: '+91 98110 33101', center: 'Noida', capacity: 32, studentsCount: 24, timing: '8:15 AM / 5:00 PM' },
      { vehicleNumber: 'HR-26-ST-4012', routeName: 'MG Road → DLF Cyber Hub Lab', driverName: 'Sunil Kumar', driverPhone: '+91 98110 33102', center: 'Gurugram', capacity: 28, studentsCount: 19, timing: '8:30 AM / 5:15 PM' },
    ]);
  }

  if ((await LibraryBook.countDocuments()) === 0) {
    await LibraryBook.insertMany([
      { title: 'Make: Arduino Bots and Gadgets', author: 'Tero Karvinen', isbn: '978-1449389710', category: 'Robotics', center: 'Noida', totalCopies: 15, availableCopies: 12 },
      { title: 'Hands-On Machine Learning with Scikit-Learn', author: 'Aurélien Géron', isbn: '978-1492032649', category: 'AI & ML', center: 'Gurugram', totalCopies: 10, availableCopies: 8 },
      { title: 'Full-Stack React & Node.js Guide', author: 'STEMkrit Press', isbn: '978-9300011223', category: 'Web Dev', center: 'Delhi', totalCopies: 20, availableCopies: 18 },
    ]);
  }
}
