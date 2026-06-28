# FarmGuard AI - Voice Note Support

Add a "Voice Notes" option to the app so users can choose between reading/typing or listening/speaking for each step. This aligns with the "warm neighbor" persona and makes the tool more accessible to smallholder farmers.

## Scope & Non-Goals
- **Scope**:
    - Add a toggle or choice at the start (or globally) to enable "Voice Mode".
    - In "Voice Mode", provide audio playback (TTS) for each prompt.
    - Provide a way to record audio (STT) for inputs like crop name, harvest time, and storage method.
    - Keep the existing text-based interface as the default or alternative.
- **Non-Goals**:
    - Real-time transcription (simpler record-then-process or just simulated audio for now if full STT is too complex for a quick fix).
    - Advanced NLP (stick to the predefined options mapped from voice).

## Auth & RLS model
**Auth in scope:** no
**Model:** no_auth_public_read
**RLS strategy:** N/A (Client-only tool)

## Affected Areas
- **I18n**: `src/lib/i18n.ts` needs voice-friendly labels.
- **UI**: `src/App.tsx` needs a "Voice Mode" state and buttons for audio control.
- **Components**: Use `lucide-react` icons for Mic/Volume.

## Implementation Phases

### Phase 1: Voice Mode Selection
- Update the language selection screen to also ask "How do you want to use FarmGuard?" (Text/Type vs. Voice/Speak).
- Store `interactionMode` in state.

### Phase 2: TTS Support (Listen)
- Use the Web Speech API (`speechSynthesis`) to read out the prompts automatically when in Voice Mode.
- Add a "Play" icon button to re-play the prompt in any mode.

### Phase 3: STT Support (Speak)
- Use the Web Speech API (`SpeechRecognition`) or a simplified "Simulated Voice Input" (voice UI with buttons for specific options) to capture farmer responses.
- For open-ended fields (quantity, location, contact), allow voice recording.

## Execution Handoff

**Plan status:** ready

**Dispatch order:**
1. frontend_engineer — Implement Voice Mode state, TTS readout, and STT input handling.

**Per-agent instructions:**
### 1. frontend_engineer
- **Phases:** 1-3
- **Scope:** 
    - Add `interactionMode` ('text' | 'voice') to state in `App.tsx`.
    - Update `language` step to include interaction mode selection.
    - Integrate `window.speechSynthesis` to read `t.welcome`, `t.step_crop`, etc., when `interactionMode === 'voice'`.
    - Integrate `window.SpeechRecognition` (or `webkitSpeechRecognition`) to allow users to speak their choices. Map spoken words (e.g., "Tomato", "Yau" for today) to state updates.
    - Add UI elements (Mic button, Speaker button) to cards.
- **Files:** `src/App.tsx`, `src/lib/i18n.ts`
- **Depends on:** none
- **Acceptance criteria:**
    - User can choose "Voice" at the start.
    - Prompts are read aloud automatically in Voice mode.
    - User can click a mic button to answer questions by speaking.
