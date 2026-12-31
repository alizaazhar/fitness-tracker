import { Link } from 'react-router-dom';
import { FiActivity } from 'react-icons/fi';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="Fitness Tracker home">
      <span className="logo-mark"><FiActivity /></span>
      Fitness Tracker
    </Link>
  );
}
