import React from 'react';
import { ExternalLink, FileText, CarFront, Clock } from 'lucide-react';

export default function Sidebar() {
  return (
    <div className="glass-panel sidebar">
      <h1>Missouri DMV</h1>
      <p>Your official-unofficial virtual assistant for navigating driver licenses, vehicle registration, and state requirements in Mo.</p>

      <ul className="quick-links">
        <li>
          <a href="#" className="link-card" onClick={(e) => e.preventDefault()}>
            <FileText size={18} /> Get a Real ID
          </a>
        </li>
        <li>
          <a href="#" className="link-card" onClick={(e) => e.preventDefault()}>
            <CarFront size={18} /> Register Vehicle
          </a>
        </li>
        <li>
          <a href="#" className="link-card" onClick={(e) => e.preventDefault()}>
            <Clock size={18} /> Office Hours & Wait Times
          </a>
        </li>
        <li>
          <a href="https://dor.mo.gov/" target="_blank" rel="noreferrer" className="link-card">
            <ExternalLink size={18} /> Official MoDOR Site
          </a>
        </li>
      </ul>
    </div>
  );
}
