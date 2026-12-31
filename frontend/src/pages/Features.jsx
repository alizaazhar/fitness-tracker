import { Link } from 'react-router-dom';
import {
  FiUser, FiActivity, FiCoffee, FiTrendingUp, FiGrid, FiBarChart2, FiPieChart, FiBell, FiSearch,
  FiSmartphone, FiDownload, FiClock, FiSettings, FiHelpCircle, FiArrowRight,
} from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';

const GROUPS = [
  { title: 'User management', items: [
    { icon: FiUser, t: 'Accounts & profiles', d: 'Register with a unique username, log in securely and keep a personal profile with photo, name and bio.', to: '/app/profile' },
  ] },
  { title: 'Fitness tracking', items: [
    { icon: FiActivity, t: 'Workout routines', d: 'Create, edit and delete routines with exercise name, sets, reps, weight and notes. Categories and tags keep them organised.', to: '/app/workouts' },
    { icon: FiCoffee, t: 'Nutrition log', d: 'Log breakfast, lunch, dinner and snacks with food items, quantities, calories and macros.', to: '/app/nutrition' },
    { icon: FiTrendingUp, t: 'Progress tracking', d: 'Record weight, body measurements and performance metrics like run times and lift maxes, visualised over time.', to: '/app/progress' },
  ] },
  { title: 'Insights', items: [
    { icon: FiGrid, t: 'Personal dashboard', d: 'Recent workouts, nutrition logs and progress on one overview screen.', to: '/app' },
    { icon: FiBarChart2, t: 'Workout analytics', d: 'Lift progression, workout frequency and full exercise history charts.', to: '/app/analytics' },
    { icon: FiPieChart, t: 'Nutrition analytics', d: 'Calorie intake, macronutrient distribution and daily consumption trends.', to: '/app/analytics' },
    { icon: FiDownload, t: 'Reports & export', d: 'Generate fitness and nutrition reports and export to PDF or CSV.', to: '/app/reports' },
  ] },
  { title: 'Stay engaged', items: [
    { icon: FiBell, t: 'Activity notifications', d: 'Get notified for completed workouts, goals reached, new followers and forum replies.', to: '/app/notifications' },
    { icon: FiClock, t: 'Reminders & alerts', d: 'Schedule reminders for workouts, meal times and fitness goals.', to: '/app/reminders' },
    { icon: FiSearch, t: 'Search & filter', d: 'Find workouts, meals or other users, and narrow results with filters and sorting.', to: '/app/search' },
  ] },
  { title: 'Built for you', items: [
    { icon: FiSettings, t: 'Preferences', d: 'Choose notification settings, metric or imperial units and light or dark theme.', to: '/app/settings' },
    { icon: FiSmartphone, t: 'Mobile responsive', d: 'Every screen adapts to phones, tablets and desktops.', to: '/app' },
    { icon: FiHelpCircle, t: 'Help & support', d: 'Contact support, report issues and send feedback from inside the app.', to: '/app/support' },
  ] },
];

export default function Features() {
  return (
    <>
      <PageHero eyebrow="Features" title="Built for every part of your training" sub="From your first log to your hundredth PR, here's everything Fitness Tracker does." />
      {GROUPS.map((g) => (
        <section key={g.title} className="section" style={{ paddingBottom: 0 }}>
          <div className="container">
            <Reveal><h2 className="section-title" style={{ fontSize: '1.6rem' }}>{g.title}</h2></Reveal>
            <div className="grid grid-3" style={{ marginTop: 20 }}>
              {g.items.map((f, i) => (
                <Reveal key={f.t} delay={i * 0.07}>
                  <TiltCard style={{ height: '100%' }}>
                    <div className="feature-icon"><f.icon /></div>
                    <h3>{f.t}</h3>
                    <p className="muted" style={{ marginBottom: 14 }}>{f.d}</p>
                    <Link to={f.to} className="row" style={{ color: 'var(--accent)', fontWeight: 600, gap: 6 }}>Open <FiArrowRight /></Link>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}
      <div style={{ height: 96 }} />
    </>
  );
}
