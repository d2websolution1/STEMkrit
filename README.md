# STEMkrit — STEAM Education Academy (MERN Stack + Real-Time Socket.IO)

A full-stack MERN (MongoDB, Express, React, Node.js) + Tailwind CSS + Socket.IO platform for **STEMkrit – STEAM Education Academy**, featuring 3 connected modules:

1. **Public Website** — Academy branding, About Us, ATL / ICT / STEAM Labs, 4 Academy Locations (Noida, Gurugram, Delhi, Lucknow), Tutor LMS-style Courses with video lectures, Online Store with 50 starter products, Contact & Registration, and Razorpay-style Checkout.
2. **Admin Panel** — Real-time MongoDB analytics dashboard, Course & Video Lecture management, Store inventory CRUD, Order & Payment tracking, Student & Instructor management, Locations & Labs management, Certificates & Reports, and Enquiries.
3. **Student Panel** — JWT authentication, Enrolled Courses, interactive Video Learning Dashboard with live progress tracking, automatic Certificate generation at 100%, My Orders, Wishlist, Profile, and Support tickets.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, Socket.IO
- **Database:** MongoDB Atlas

## Setup & Run
1. Copy `server/.env.example` to `server/.env` and set your `MONGODB_URI` and `JWT_SECRET`.
2. Install all dependencies:
   ```bash
   npm run install:all
   ```
3. Run both API and React dev server:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
