import { COLOUR_PALETTE, ITEM_CATEGORIES, KNOWN_LOCATIONS } from '../data/categories';
import { matchLocationFromText } from './locationService';

/**
 * Local Rule-Based Conversational Assistant Service
 * Operates 100% locally in JavaScript without external LLM APIs.
 * Supports separate Lost and Found interview flows, entity extraction, and follow-up prompts.
 */

export function extractEntitiesFromText(text = '') {
  const lower = String(text).toLowerCase().trim();
  const extracted = {};

  // Category detection
  for (const cat of ITEM_CATEGORIES) {
    if (cat.keywords.some((kw) => lower.includes(kw))) {
      extracted.category = cat.label;
      break;
    }
  }

  // Colour detection
  for (const col of COLOUR_PALETTE) {
    if (col.aliases.some((alias) => new RegExp(`\\b${alias}\\b`, 'i').test(lower))) {
      extracted.colour = col.name;
      break;
    }
  }

  // Location detection
  const matchedLoc = matchLocationFromText(lower);
  if (matchedLoc) {
    extracted.locationLabel = matchedLoc.locationLabel;
    extracted.locationZone = matchedLoc.locationZone;
    extracted.coordinates = matchedLoc.coordinates;
  }

  // Date parsing ("today", "yesterday", "N days ago", YYYY-MM-DD)
  const today = new Date();
  if (/\btoday\b|\bjust now\b|\bthis morning\b|\bthis afternoon\b|\bthis evening\b/i.test(lower)) {
    extracted.eventDate = today.toISOString().split('T')[0];
  } else if (/\byesterday\b/i.test(lower)) {
    const d = new Date(today.getTime() - 86400000);
    extracted.eventDate = d.toISOString().split('T')[0];
  } else {
    const daysMatch = lower.match(/(\d+)\s+days?\s+ago/);
    if (daysMatch) {
      const n = Math.min(365, parseInt(daysMatch[1], 10));
      const d = new Date(today.getTime() - n * 86400000);
      extracted.eventDate = d.toISOString().split('T')[0];
    } else {
      const isoMatch = lower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
      if (isoMatch) {
        extracted.eventDate = isoMatch[1];
      }
    }
  }

  return extracted;
}

export const LOST_STEPS = [
  {
    key: 'itemName',
    prompt: 'Hi! I am the RE:FOUND local intake assistant. What did you lose? (For example: "Matte black backpack" or "iPhone 15 in clear case")',
    quickChips: ['Black backpack', 'Silver watch', 'Brown leather wallet', 'Smartphone', 'Wireless earbuds'],
  },
  {
    key: 'description',
    prompt: 'Got it. Can you describe how it looks — material, brand, size, or general condition?',
    quickChips: ['Nylon with laptop sleeve', 'Compact metallic frame', 'Stitched leather, slightly worn'],
  },
  {
    key: 'colour',
    prompt: 'What is its primary colour?',
    quickChips: ['Black', 'Silver / Grey', 'Blue', 'Brown / Tan', 'White', 'Red'],
  },
  {
    key: 'distinctiveFeatures',
    prompt: 'Does it have any unique marks, stickers, pins, scratches, or identifying features? (You can also add a hidden detail only you know for verification.)',
    quickChips: ['Silver rocket pin on strap', 'Small scratch near corner', 'Holographic sticker on back', 'No visible marks'],
  },
  {
    key: 'locationLabel',
    prompt: 'Where did you last see it? You can name a campus/city spot or click "Use My GPS" below.',
    quickChips: KNOWN_LOCATIONS.slice(0, 5).map((l) => l.label),
  },
  {
    key: 'eventDate',
    prompt: 'Approximately when did you lose it? (e.g., "today", "yesterday", "2 days ago", or YYYY-MM-DD)',
    quickChips: ['Today', 'Yesterday', '2 days ago', '3 days ago'],
  },
  {
    key: 'photo',
    prompt: 'Can you upload a photograph if you have one? Use the upload panel on the right, or click "Skip photo" to generate your structured report.',
    quickChips: ['Skip photo and review report'],
  },
];

export const FOUND_STEPS = [
  {
    key: 'itemName',
    prompt: 'Thank you for helping return someone’s belonging! What did you find? (e.g., "Black backpack" or "Leather wallet")',
    quickChips: ['Black backpack', 'Smartphone', 'Brown wallet', 'Keychain', 'Silver watch'],
  },
  {
    key: 'locationLabel',
    prompt: 'Where did you find it? You can type a landmark or use approximate browser GPS.',
    quickChips: KNOWN_LOCATIONS.slice(0, 5).map((l) => l.label),
  },
  {
    key: 'eventDate',
    prompt: 'When did you find it? (e.g., "today", "yesterday", or YYYY-MM-DD)',
    quickChips: ['Today', 'Yesterday', '2 days ago'],
  },
  {
    key: 'description',
    prompt: 'What does it look like? Please mention its colour, material, and any visible marks (avoid posting private ID numbers publicly).',
    quickChips: ['Black nylon with silver pin', 'Grey phone in clear cover', 'Brown stitched leather'],
  },
  {
    key: 'photo',
    prompt: 'Can you upload a photograph of the found item? You can attach one in the panel or skip.',
    quickChips: ['Skip photo'],
  },
  {
    key: 'safeAndAvailable',
    prompt: 'Final check: Is the item currently safe and available for verified return?',
    quickChips: ['Yes, it is safe with me', 'Yes, dropped at campus desk'],
  },
];

export function processConversationAnswer({ mode, stepIndex, userText, draft }) {
  const steps = mode === 'lost' ? LOST_STEPS : FOUND_STEPS;
  const currentStep = steps[stepIndex];
  const cleanText = String(userText || '').trim();
  const entities = extractEntitiesFromText(cleanText);
  const nextDraft = { ...draft };

  let followUpNote = '';

  if (currentStep.key === 'itemName') {
    if (cleanText.length < 2) {
      return {
        accepted: false,
        reply: 'Could you share a short item name (at least 2 characters) so I can categorize it?',
        nextStepIndex: stepIndex,
        draft: nextDraft,
      };
    }
    nextDraft.itemName = cleanText;
    if (entities.category && (!nextDraft.category || nextDraft.category === 'Other belongings')) {
      nextDraft.category = entities.category;
    }
    if (entities.colour && (!nextDraft.colour || nextDraft.colour === 'Unknown')) {
      nextDraft.colour = entities.colour;
    }
    if (!nextDraft.category) nextDraft.category = 'Other belongings';
  } else if (currentStep.key === 'description') {
    if (cleanText.length < 3) {
      return {
        accepted: false,
        reply: 'A few more words about how it looks (shape, material, or brand) will greatly improve match accuracy.',
        nextStepIndex: stepIndex,
        draft: nextDraft,
      };
    }
    nextDraft.description = cleanText;
    if (entities.colour && (!nextDraft.colour || nextDraft.colour === 'Unknown')) {
      nextDraft.colour = entities.colour;
    }
    if (entities.category && nextDraft.category === 'Other belongings') {
      nextDraft.category = entities.category;
    }
    if (mode === 'found' && !nextDraft.distinctiveFeatures) {
      nextDraft.distinctiveFeatures = cleanText;
    }
  } else if (currentStep.key === 'colour') {
    nextDraft.colour = entities.colour || cleanText;
  } else if (currentStep.key === 'distinctiveFeatures') {
    nextDraft.distinctiveFeatures = cleanText;
    // Also store as private clue seed if user shared specific text
    if (!/no visible marks/i.test(cleanText)) {
      nextDraft.privateVerificationClue = cleanText;
    }
  } else if (currentStep.key === 'locationLabel') {
    if (entities.locationLabel) {
      nextDraft.locationLabel = entities.locationLabel;
      nextDraft.locationZone = entities.locationZone;
      nextDraft.coordinates = entities.coordinates;
    } else if (cleanText.length >= 2) {
      nextDraft.locationLabel = cleanText;
      nextDraft.locationZone = nextDraft.locationZone || 'Custom Area';
    } else {
      return {
        accepted: false,
        reply: 'Please enter an approximate location or select one of the quick landmarks.',
        nextStepIndex: stepIndex,
        draft: nextDraft,
      };
    }
  } else if (currentStep.key === 'eventDate') {
    if (entities.eventDate) {
      nextDraft.eventDate = entities.eventDate;
    } else {
      const parsed = new Date(cleanText);
      if (!Number.isNaN(parsed.getTime())) {
        nextDraft.eventDate = parsed.toISOString().split('T')[0];
      } else {
        nextDraft.eventDate = new Date().toISOString().split('T')[0];
        followUpNote = 'I could not parse an exact date, so I defaulted to today — you can adjust it in the summary card. ';
      }
    }
  } else if (currentStep.key === 'photo') {
    // User skipped or acknowledged photo step via chat
  } else if (currentStep.key === 'safeAndAvailable') {
    nextDraft.safeAndAvailable = !/\bno\b/i.test(cleanText);
  }

  let nextIdx = stepIndex + 1;

  // Smart skip: if colour was already extracted earlier in Lost flow, confirm and skip redundant question
  if (mode === 'lost' && steps[nextIdx]?.key === 'colour' && nextDraft.colour && nextDraft.colour !== 'Unknown') {
    followUpNote += `I detected the colour as **${nextDraft.colour}** from your description. `;
    nextIdx += 1;
  }

  const isComplete = nextIdx >= steps.length;
  const reply = isComplete
    ? `${followUpNote}All essential details are captured! Please review or edit the structured summary card on the right, then click **Save & Find Matches**.`
    : `${followUpNote}${steps[nextIdx].prompt}`;

  return {
    accepted: true,
    reply,
    nextStepIndex: nextIdx,
    isComplete,
    draft: nextDraft,
  };
}
