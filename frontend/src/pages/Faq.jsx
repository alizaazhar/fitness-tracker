import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';

export const FAQS = [
  ['Is Fitness Tracker free?', 'Yes. The Starter plan is free forever and includes workout, nutrition and progress tracking.'],
  ['Can I use it on my phone?', 'Yes. Fitness Tracker is fully responsive and works on phones, tablets and desktops in any modern browser.'],
  ['How is my data protected?', 'Passwords are hashed, all traffic uses HTTPS and sensitive data is encrypted at rest. Only you can see your private data.'],
  ['Can I export my data?', 'Yes. Go to Reports & Export to download progress and nutrition data as PDF or CSV at any time.'],
  ['Can I switch between kg and lb?', 'Yes. Change units in Settings and every screen updates instantly.'],
  ['How do I delete my account?', 'Open Settings → Privacy & data → Delete account. All your data is permanently removed, in line with GDPR.'],
  ['Which browsers are supported?', 'The latest versions of Chrome, Firefox, Safari and Edge.'],
];

export default function Faq() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Frequently asked questions" sub="Can't find an answer? Our support team is one message away." />
      <section className="section">
        <div className="container" style={{ maxWidth: 820, display: 'grid', gap: 14 }}>
          {FAQS.map(([q, a], i) => (
            <Reveal key={q} delay={i * 0.04}>
              <details className="faq"><summary>{q} <FiPlus /></summary><p>{a}</p></details>
            </Reveal>
          ))}
          <p className="muted" style={{ textAlign: 'center', marginTop: 20 }}>Still have questions? <Link to="/contact" style={{ color: 'var(--accent)' }}>Contact us</Link></p>
        </div>
      </section>
    </>
  );
}
