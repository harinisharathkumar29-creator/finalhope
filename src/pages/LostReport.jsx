import { Info } from 'lucide-react';
import ChatInterface from '../components/ChatInterface';

export default function LostReport() {
  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: 24 }}>
          <span className="badge badge-amber" style={{ marginBottom: 10 }}>I Lost Something</span>
          <h1 className="section-title">Conversational Lost Item Assistant</h1>
          <p className="section-subtitle">
            Tell our local intake assistant what happened in plain English. It extracts structured attributes,
            analyzes optional photos locally, and immediately checks for matching found reports.
          </p>
        </div>

        <div className="prototype-notice" style={{ marginBottom: 22 }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Local Prototype Transparency:</strong> This conversational assistant runs on local
            JavaScript rule-based NLP (not an external LLM API). Reports are persisted in your browser’s
            <code>localStorage</code> and private verification clues are hidden from public search listings.
          </div>
        </div>

        <ChatInterface mode="lost" />
      </div>
    </section>
  );
}
