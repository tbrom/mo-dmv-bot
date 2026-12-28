import { CarFront, Clock, ExternalLink, FileText } from 'lucide-react';

const TOPICS = [
  { label: 'Get a Real ID', question: 'How do I get a Real ID?', Icon: FileText },
  { label: 'Register a vehicle', question: 'How do I register a vehicle?', Icon: CarFront },
  { label: 'Find an office', question: 'What license office is near me, and when is it open?', Icon: Clock },
];

interface Props {
  onAsk: (question: string) => void;
  disabled: boolean;
}

export default function Sidebar({ onAsk, disabled }: Props) {
  return (
    <aside className="glass-panel sidebar">
      <h1>Missouri DMV</h1>
      <p>
        An unofficial assistant for driver licenses, vehicle registration and state requirements in
        Missouri.
      </p>

      <ul className="quick-links">
        {TOPICS.map(({ label, question, Icon }) => (
          <li key={label}>
            <button
              type="button"
              className="link-card"
              disabled={disabled}
              onClick={() => onAsk(question)}
            >
              <Icon size={18} aria-hidden /> {label}
            </button>
          </li>
        ))}
        <li>
          <a href="https://dor.mo.gov/" target="_blank" rel="noreferrer" className="link-card">
            <ExternalLink size={18} aria-hidden /> Official MoDOR site
          </a>
        </li>
      </ul>
    </aside>
  );
}
