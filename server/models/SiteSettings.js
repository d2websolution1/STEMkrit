import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    announcementActive: { type: Boolean, default: true },
    announcementText: {
      type: String,
      default: '🎉 Admissions Open for 2026 Batches! Use code STEM20 for 20% OFF on courses & kits.',
    },
    announcementLink: { type: String, default: '/admission' },
    heroTagline: { type: String, default: 'Learn • Practice • Innovate' },
    heroTitle: { type: String, default: 'STEMkrit STEAM Education Academy' },
    aboutMission: {
      type: String,
      default:
        'To empower every learner with hands-on Science, Technology, Engineering, Arts & Mathematics mastery through world-class ATL Labs, live mentorship, and structured digital learning.',
    },
    aboutVision: {
      type: String,
      default:
        'To build India’s most impactful hybrid STEAM ecosystem bridging school classrooms, university labs, and future-ready technology careers.',
    },
    contactEmail: { type: String, default: 'admissions@stemkrit.com' },
    contactPhone: { type: String, default: '+91 98110 45101' },
    seoTitle: { type: String, default: 'STEMkrit — STEAM Education Academy | AI, Robotics, Coding & ATL Labs' },
    seoDescription: {
      type: String,
      default: 'Learn AI, Robotics, Coding, and Data Science with live Google Meet classes, ATL Labs, test series, verified QR certificates, and 50+ educational kits.',
    },
    googleAnalyticsId: { type: String, default: '' },
    footerNote: { type: String, default: 'Empowering young minds with future-ready STEAM skills.' },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
