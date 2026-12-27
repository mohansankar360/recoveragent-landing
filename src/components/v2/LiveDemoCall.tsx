'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Microphone, PhoneDisconnect } from '@phosphor-icons/react';
import { trackEvent } from '@/lib/analytics';
import s from './V2Landing.module.css';

type Phase = 'idle' | 'asking' | 'connecting' | 'live' | 'ended' | 'error';
type Problem = 'mic' | 'limit' | 'unavailable' | 'dropped';

const MESSAGES: Record<Problem, string> = {
  mic: 'We couldn’t use your microphone. Allow it in your browser’s address bar and try again.',
  limit: 'You’ve already tried the live agent today. Our team will call you instead.',
  unavailable: 'The live agent isn’t available right now. Our team will call you instead.',
  dropped: 'The call dropped. Our team will call you instead.',
};

// If the agent has not spoken within this long, the call is not going to work.
const AGENT_WAIT_MS = 20_000;

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  return `${m}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * A live voice call with the AI sales agent, in the browser. It only appears once the visitor's
 * number and name are saved, so the lead exists before anyone speaks. The microphone is requested
 * before a session is created, so a refusal never uses up a call.
 */
export function LiveDemoCall({ whatsapp, name, storeUrl, leadId, product, source }: {
  whatsapp: string;
  name: string;
  storeUrl: string;
  leadId?: string;
  product?: 'ai-agent';
  source: string;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [problem, setProblem] = useState<Problem>();
  const [agentSpeaking, setAgentSpeaking] = useState(false);
  const [left, setLeft] = useState(0);
  const room = useRef<import('livekit-client').Room | null>(null);
  const audio = useRef<HTMLElement[]>([]);
  const waitTimer = useRef(0);
  const tick = useRef(0);
  const phaseRef = useRef<Phase>('idle');
  const move = (next: Phase) => { phaseRef.current = next; setPhase(next); };

  const cleanup = useCallback(() => {
    window.clearTimeout(waitTimer.current);
    window.clearInterval(tick.current);
    audio.current.forEach((el) => el.remove());
    audio.current = [];
    const active = room.current;
    room.current = null;
    void active?.disconnect();
    setAgentSpeaking(false);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const fail = useCallback((why: Problem) => {
    cleanup();
    setProblem(why);
    move('error');
    trackEvent('live_demo_failed', { source, reason: why });
  }, [cleanup, source]);

  const finish = useCallback(() => {
    if (phaseRef.current === 'live') trackEvent('live_demo_ended', { source });
    cleanup();
    move('ended');
  }, [cleanup, source]);

  const start = async () => {
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'error') return;
    setProblem(undefined);
    trackEvent('live_demo_started', { source });
    move('asking');

    try {
      const probe = await navigator.mediaDevices.getUserMedia({ audio: true });
      probe.getTracks().forEach((track) => track.stop());
    } catch {
      fail('mic');
      return;
    }

    move('connecting');
    let session: { url: string; token: string; maxSeconds: number };
    try {
      const response = await fetch('/api/live-demo/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ whatsapp, name, storeUrl, leadId, product }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) { fail(response.status === 429 ? 'limit' : 'unavailable'); return; }
      session = data;
    } catch {
      fail('unavailable');
      return;
    }

    try {
      const { Room, RoomEvent, Track } = await import('livekit-client');
      const next = new Room({ audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      room.current = next;

      next.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind !== Track.Kind.Audio) return;
        const el = track.attach();
        document.body.appendChild(el);
        audio.current.push(el);
        if (phaseRef.current === 'connecting') {
          window.clearTimeout(waitTimer.current);
          move('live');
          setLeft(session.maxSeconds);
          trackEvent('live_demo_connected', { source });
          const endsAt = Date.now() + session.maxSeconds * 1000;
          tick.current = window.setInterval(() => {
            const remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
            setLeft(remaining);
            if (remaining === 0) finish();
          }, 500);
        }
      });
      next.on(RoomEvent.ActiveSpeakersChanged, (speakers) => setAgentSpeaking(speakers.some((p) => !p.isLocal)));
      // The agent hanging up ends the call, as does losing the connection.
      next.on(RoomEvent.ParticipantDisconnected, () => {
        if (next.remoteParticipants.size > 0) return;
        if (phaseRef.current === 'live') finish(); else fail('unavailable');
      });
      next.on(RoomEvent.Disconnected, () => {
        if (room.current !== next) return;
        if (phaseRef.current === 'live') finish(); else fail('dropped');
      });

      await next.connect(session.url, session.token);
      await next.localParticipant.setMicrophoneEnabled(true);
      await next.startAudio();
      waitTimer.current = window.setTimeout(() => { if (phaseRef.current === 'connecting') fail('unavailable'); }, AGENT_WAIT_MS);
    } catch {
      fail('unavailable');
    }
  };

  if (phase === 'ended') {
    return <p className={s.liveNote} role="status">Thanks for talking to our agent. Our team has your answers and will call you on +91 {whatsapp}.</p>;
  }

  if (phase === 'live' || phase === 'connecting' || phase === 'asking') {
    const live = phase === 'live';
    return (
      <div className={s.liveBox} role="status" aria-live="polite">
        <div className={s.liveBars} data-speaking={agentSpeaking || undefined} aria-hidden>
          <i /><i /><i /><i /><i />
        </div>
        <p className={s.liveStatus}>
          {phase === 'asking' ? 'Allow your microphone to start' : live ? (agentSpeaking ? 'Agent is speaking' : 'Listening to you') : 'Connecting you to the agent…'}
        </p>
        {live && <span className={s.liveTime}>{clock(left)} left</span>}
        <button type="button" className={s.liveEnd} onClick={finish}><PhoneDisconnect size={18} weight="bold" aria-hidden /> End call</button>
      </div>
    );
  }

  return (
    <div className={s.liveBox}>
      <button type="button" className={`${s.btn} ${s.btnBlue} ${s.btnBlock}`} onClick={start}>
        <Microphone size={20} weight="bold" aria-hidden /> Talk to our AI agent now
      </button>
      <p className={s.liveNote}>A short live voice call in your browser. It will ask a few questions about your store.</p>
      {phase === 'error' && problem && <p className={s.checkError} role="alert">{MESSAGES[problem]}</p>}
    </div>
  );
}
