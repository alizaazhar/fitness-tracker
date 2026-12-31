import PageHero from '../components/PageHero';

const PRIVACY = [
  ['What we collect', 'Account details (name, username, email, profile photo), and the fitness data you log: workouts, meals, body measurements and reminders.'],
  ['How we use it', 'Only to run your dashboard, analytics, reports and notifications. We never sell personal data.'],
  ['Security', 'Passwords are hashed with bcrypt, all traffic is encrypted with TLS, and sensitive fields are encrypted at rest. Access control ensures you only see your own data, or data others chose to make public.'],
  ['Your consent', 'You choose what is public in Settings → Privacy. Optional analytics and data sharing are off unless you turn them on.'],
  ['Your GDPR rights', 'You can access, export (PDF/CSV), correct or permanently delete your data at any time from Settings or Reports.'],
  ['Backups & retention', 'Encrypted backups run automatically every day and are kept for 30 days. Deleted accounts are removed from backups within that window.'],
];
const TERMS = [
  ['Using Fitness Tracker', 'You must be at least 16 years old and keep your login details secure.'],
  ['Health disclaimer', 'Fitness Tracker is a tracking tool, not medical advice. Consult a professional before starting a new program.'],
  ['Your content', 'You own the data you log. You give us permission to store and process it to provide the service.'],
  ['Availability', 'We aim for at least 99% uptime and announce scheduled maintenance in advance.'],
  ['Changes', 'We may update these terms and will notify you of significant changes by email or in-app notification.'],
];

export default function Legal({ type }) {
  const privacy = type === 'privacy';
  const items = privacy ? PRIVACY : TERMS;
  return (
    <>
      <PageHero eyebrow="Legal" title={privacy ? 'Privacy Policy' : 'Terms of Service'} sub="Last updated: December 2026" />
      <section className="section">
        <div className="container" style={{ maxWidth: 820, display: 'grid', gap: 28 }}>
          {items.map(([h, p]) => (
            <div key={h} id={h.includes('GDPR') ? 'gdpr' : undefined}>
              <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>{h}</h2>
              <p className="muted">{p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
