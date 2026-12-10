import { ShieldCheck } from 'lucide-react';
import ChatInterface from '../components/ChatInterface';

export default function FoundReport() {
  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <span className="badge badge-emerald" style={{ marginBottom: 10 }}>I Found Something</span>
          <h1 className="section-title">Conversational Found Item Intake</h1>
          <p className="section-subtitle">
            Help return a lost belonging safely. Share visible details while keeping sensitive identifiers
            private so the rightful owner can verify ownership.
          </p>
        </div>

        <div className="prototype-notice" style={{ marginBottom: 22 }}>
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Privacy-First Reporting:</strong> Never publish full ID numbers, bank details, or private
            passwords. Keep one unique characteristic in the private verification field to verify claimants.
          </div>
        </div>

        <ChatInterface mode="found" />
      </div>
    </section>
  );
}
