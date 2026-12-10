import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, CheckCircle2, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import { COLOUR_PALETTE, ITEM_CATEGORIES } from '../data/categories';
import {
  FOUND_STEPS,
  LOST_STEPS,
  processConversationAnswer,
} from '../services/conversationService';
import { findMatchesForReport } from '../services/matchingService';
import { addReport } from '../services/storageService';
import { useAppState } from '../services/AppContext';
import LocationCard from './LocationCard';
import UploadBox from './UploadBox';

export default function ChatInterface({ mode = 'lost' }) {
  const navigate = useNavigate();
  const { appState } = useAppState();
  const steps = mode === 'lost' ? LOST_STEPS : FOUND_STEPS;

  const createInitialDraft = () => ({
    type: mode,
    itemName: '',
    category: 'Other belongings',
    colour: 'Unknown',
    description: '',
    distinctiveFeatures: '',
    privateVerificationClue: '',
    locationLabel: '',
    locationZone: '',
    coordinates: null,
    eventDate: new Date().toISOString().split('T')[0],
    safeAndAvailable: true,
    imageDataUrl: null,
    imageAnalysis: null,
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [draft, setDraft] = useState(createInitialDraft);
  const [messages, setMessages] = useState([
    { id: 'm0', sender: 'bot', text: steps[0].prompt },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [submitErrors, setSubmitErrors] = useState([]);
  const [savedResult, setSavedResult] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const resetChat = () => {
    setStepIndex(0);
    setIsComplete(false);
    setDraft(createInitialDraft());
    setMessages([{ id: 'm0', sender: 'bot', text: steps[0].prompt }]);
    setInputValue('');
    setSubmitErrors([]);
    setSavedResult(null);
  };

  const sendAnswer = (textToSend) => {
    const clean = String(textToSend || '').trim();
    if (!clean || isTyping) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const outcome = processConversationAnswer({
        mode,
        stepIndex: Math.min(stepIndex, steps.length - 1),
        userText: clean,
        draft,
      });

      setDraft(outcome.draft);
      if (outcome.accepted) {
        setStepIndex(outcome.nextStepIndex);
        if (outcome.isComplete) setIsComplete(true);
      }

      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, sender: 'bot', text: outcome.reply },
      ]);
      setIsTyping(false);
    }, 240);
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    sendAnswer(inputValue);
  };

  const handleSaveReport = () => {
    setSubmitErrors([]);
    const res = addReport({
      ...draft,
      reporterId: appState.user.id,
      reporterName: appState.user.name,
    });
    if (!res.ok) {
      setSubmitErrors(res.errors || ['Please complete required report fields.']);
      return;
    }

    const matches = findMatchesForReport(res.report, res.state.reports, 35);
    setSavedResult({ report: res.report, matches });
  };

  const currentChips = !isComplete && steps[stepIndex] ? steps[stepIndex].quickChips : [];

  if (savedResult) {
    return (
      <div className="glass-card fade-up" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <CheckCircle2 size={28} color="#10b981" />
          <div>
            <h2 style={{ fontSize: '1.45rem' }}>
              {mode === 'lost' ? 'Lost Report Saved Locally' : 'Found Report Saved Locally'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Report ID: <strong>{savedResult.report.id}</strong> • Stored in browser localStorage
            </p>
          </div>
        </div>

        <div className="prototype-notice" style={{ marginBottom: 20 }}>
          <Sparkles size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Instant Smart Match Scan Completed:</strong> Found{' '}
            <strong>{savedResult.matches.length}</strong> potential candidate(s) across locally stored{' '}
            {mode === 'lost' ? 'found' : 'lost'} reports.
          </div>
        </div>

        {savedResult.matches.length > 0 && (
          <div style={{ display: 'grid', gap: 12, marginBottom: 22 }}>
            {savedResult.matches.slice(0, 3).map((m) => {
              const peer = mode === 'lost' ? m.foundReport : m.lostReport;
              return (
                <div key={m.id} className="match-item-pane" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{peer.itemName}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {peer.locationLabel} • {m.distanceLabel} • {m.label}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="badge badge-cyan">{m.totalScore}% Match Score</span>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(`/matches?highlight=${encodeURIComponent(m.id)}`)}
                    >
                      Compare &amp; Verify
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/matches')}>
            Open Match Results Page
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
            View in Recovery Dashboard
          </button>
          <button type="button" className="btn btn-ghost" onClick={resetChat}>
            <RotateCcw size={15} /> Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-layout">
      {/* Left: Conversational Assistant */}
      <div className="glass-card chat-window">
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="chat-avatar bot">
              <Bot size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                RE:FOUND {mode === 'lost' ? 'Lost Item' : 'Found Item'} Assistant
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Local Rule-Based NLP • Step {Math.min(stepIndex + 1, steps.length)} of {steps.length}
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={resetChat}>
            <RotateCcw size={14} /> Restart
          </button>
        </div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-bubble-row ${msg.sender}`}>
              <div className={`chat-avatar ${msg.sender}`}>
                {msg.sender === 'bot' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={`chat-bubble ${msg.sender}`}>{msg.text}</div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-bubble-row bot">
              <div className="chat-avatar bot">
                <Bot size={16} />
              </div>
              <div className="chat-bubble bot">
                <div className="typing-dots">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {currentChips.length > 0 && (
          <div className="chat-quick-chips">
            {currentChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="quick-chip"
                onClick={() => sendAnswer(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <form className="chat-input-bar" onSubmit={handleSubmitForm}>
          <input
            type="text"
            className="input-field"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={
              isComplete
                ? 'You can still refine details on the right panel...'
                : 'Type your response naturally...'
            }
          />
          <button type="submit" className="btn btn-primary" disabled={!inputValue.trim() || isTyping}>
            <Send size={16} />
          </button>
        </form>
      </div>

      {/* Right: Editable Structured Report + Visual Upload + Location */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.08rem' }}>Structured Report Summary</h3>
            <span className={`badge ${mode === 'lost' ? 'badge-amber' : 'badge-emerald'}`}>
              {mode === 'lost' ? 'LOST REPORT' : 'FOUND REPORT'}
            </span>
          </div>

          <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
            <div>
              <label className="input-label">Item Name *</label>
              <input
                type="text"
                className="input-field"
                value={draft.itemName}
                onChange={(e) => setDraft({ ...draft, itemName: e.target.value })}
                placeholder="e.g., Black backpack"
              />
            </div>

            <div>
              <label className="input-label">Category *</label>
              <select
                className="select-field"
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 12, marginBottom: 12 }}>
            <div>
              <label className="input-label">Primary Colour</label>
              <select
                className="select-field"
                value={draft.colour}
                onChange={(e) => setDraft({ ...draft, colour: e.target.value })}
              >
                <option value="Unknown">Unknown / Mixed</option>
                {COLOUR_PALETTE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Approximate Date *</label>
              <input
                type="date"
                className="input-field"
                value={draft.eventDate}
                onChange={(e) => setDraft({ ...draft, eventDate: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="input-label">Appearance Description</label>
            <textarea
              rows={2}
              className="textarea-field"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Brand, material, size, condition..."
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="input-label">Distinctive Marks / Public Features</label>
            <input
              type="text"
              className="input-field"
              value={draft.distinctiveFeatures}
              onChange={(e) => setDraft({ ...draft, distinctiveFeatures: e.target.value })}
              placeholder="Stickers, scratches, pins, keychains..."
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="input-label">
              Private Verification Clue (Hidden from public search)
            </label>
            <input
              type="text"
              className="input-field"
              value={draft.privateVerificationClue}
              onChange={(e) => setDraft({ ...draft, privateVerificationClue: e.target.value })}
              placeholder={
                mode === 'lost'
                  ? 'Contents, lock-screen image, engraving...'
                  : 'Hidden detail to verify true owner...'
              }
            />
          </div>

          {mode === 'found' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', marginBottom: 14, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={draft.safeAndAvailable}
                onChange={(e) => setDraft({ ...draft, safeAndAvailable: e.target.checked })}
              />
              <span>Item is currently safe and available for verified return</span>
            </label>
          )}

          {submitErrors.length > 0 && (
            <div className="prototype-notice prototype-notice-amber" style={{ marginBottom: 12 }}>
              <div>{submitErrors.join(' ')}</div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={handleSaveReport}
          >
            <Sparkles size={16} /> Save Report &amp; Search Matches
          </button>
        </div>

        <UploadBox
          imageDataUrl={draft.imageDataUrl}
          imageAnalysis={draft.imageAnalysis}
          onImageAnalyzed={({ imageDataUrl, imageAnalysis }) =>
            setDraft((prev) => ({
              ...prev,
              imageDataUrl,
              imageAnalysis,
              colour:
                prev.colour === 'Unknown' && imageAnalysis?.dominantColour
                  ? imageAnalysis.dominantColour
                  : prev.colour,
            }))
          }
          onApplySuggestion={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        />

        <LocationCard
          locationLabel={draft.locationLabel}
          coordinates={draft.coordinates}
          onSelectLocation={(loc) => setDraft((prev) => ({ ...prev, ...loc }))}
          title="Capture Last Seen / Found Location"
        />
      </div>
    </div>
  );
}
