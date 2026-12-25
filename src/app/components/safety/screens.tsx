import type { ReactNode, Ref } from 'react';
import { Icon } from '../Icon';

/** Everything on these screens is sample data. */
export const RIDE = { driver: 'Ramesh K', plate: 'KA 00 AB 0000', near: 'Bannerghatta Main Rd, Hulimavu', drop: 'Begur Lake' };

/** Takes what sits behind an open sheet out of reach of keyboards and screen readers. */
export const behind = (open: boolean) => (open ? { inert: '' } : {});

export type HelpKind = 'call' | 'silent';

/** What a rider reads out when an operator asks where they are. */
export function ReadOut() {
  const rows = [['Vehicle', `Bike · ${RIDE.plate}`], ['Driver', `${RIDE.driver} · Rapido`], ['Near', RIDE.near]];
  return (
    <div className="sf-panel sf-readout">
      <div className="sf-label">If they ask, read this out</div>
      {rows.map(([name, value]) => <div className="sf-pair" key={name}><span>{name}</span><b>{value}</b></div>)}
    </div>
  );
}

interface HelpScreenProps {
  kind: HelpKind;
  onKind?: (kind: HelpKind) => void;
  /** The slide control. */
  children: ReactNode;
}

export function HelpScreen({ kind, onKind, children }: HelpScreenProps) {
  const options = [
    { id: 'call' as const, icon: <Icon name="phone" />, name: 'Call 112', text: 'Police, ambulance or fire. Opens your dialer with 112 ready.' },
    { id: 'silent' as const, icon: <Icon name="bell-off" />, name: 'Silent alert', text: 'No call. Texts your live trip to Amma and Rahul.' },
  ];
  return (
    <div className="sf-help">
      <div className="sf-title">Get emergency help</div>
      <div className="sf-sub">bob opens your phone’s dialer. You place the call.</div>
      <div className="sf-options" role="radiogroup" aria-label="Kind of help">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={kind === o.id} className="sf-option" onClick={() => onKind?.(o.id)}>
            <span className="sf-disc">{o.icon}</span>
            <span className="sf-option-text"><b>{o.name}</b><span>{o.text}</span></span>
            <span className="sf-radio" />
          </button>
        ))}
      </div>
      <ReadOut />
      <div className="sf-foot">{children}</div>
    </div>
  );
}

/** The slide track. The knob's position is set from outside, straight on the elements. */
export function SlideTrack({ label, trackRef, children }: { label: string; trackRef?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <div className="sf-slide" ref={trackRef}>
      <span className="sf-slide-label">{label}</span>
      {children ?? <span className="sf-knob"><Icon name="arrow-right" /></span>}
    </div>
  );
}

export function DialerScreen({ onCall, onBack }: { onCall?: () => void; onBack?: () => void }) {
  return (
    <div className="sf-dialer">
      <div className="sf-label">Your phone’s dialer</div>
      <div className="sf-number" aria-label="112">{['1', '1', '2'].map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}</div>
      <div className="sf-keys" aria-hidden="true">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => <span key={k}>{k}</span>)}</div>
      <button type="button" className="sf-call" onClick={onCall} aria-label="Call. This is a demo, nothing is dialled."><Icon name="phone" /></button>
      <div className="sf-sub">You decide whether to press call. This is a demo, so nothing is dialled.</div>
      <button type="button" className="sf-textbutton" onClick={onBack}>Back to bob</button>
    </div>
  );
}

export type Step = { name: string; text: string; waiting?: boolean };

export const callSteps = (offline = false): Step[] => [
  { name: 'Dialer opened with 112', text: 'You place the call from your phone' },
  offline
    ? { name: 'SMS to Amma and Rahul is waiting', text: 'We’ll send it when you’re back online', waiting: true }
    : { name: 'Amma and Rahul got an SMS', text: 'With your live trip link' },
  { name: 'Live trip link stays on', text: 'Until you end emergency mode', waiting: true },
];

export const silentSteps: Step[] = [
  { name: 'Amma and Rahul got an SMS', text: 'With your live trip link' },
  { name: 'Live trip link stays on', text: 'Until you end the alert', waiting: true },
];

interface ActiveScreenProps { kind: HelpKind; steps: Step[]; children?: ReactNode }

export function ActiveScreen({ kind, steps, children }: ActiveScreenProps) {
  return (
    <div className="sf-active">
      <div className="sf-beacon"><span /><span /><i>{kind === 'call' ? <Icon name="phone" /> : <Icon name="bell-off" />}</i></div>
      <div className="sf-title">{kind === 'call' ? 'Emergency mode on' : 'Silent alert sent'}</div>
      <div className="sf-sub">{kind === 'call' ? 'Started 6:21 PM' : '6:21 PM · No call placed'}</div>
      <div className="sf-panel sf-steps">
        {steps.map((s) => (
          <div className="sf-step" key={s.name} data-waiting={s.waiting || undefined}>
            <i>{s.waiting ? <Icon name="clock" /> : <Icon name="check" />}</i>
            <span><b>{s.name}</b><span>{s.text}</span></span>
          </div>
        ))}
      </div>
      <ReadOut />
      <div className="sf-foot">{children}</div>
    </div>
  );
}

const ROUTE = 'M70 208 C74 130 128 150 190 118 S286 96 292 40';
const DETOUR = 'M70 208 C74 130 128 150 172 128 C214 150 236 176 300 186';

/** A plain map: the usual route, and the one the ride really takes. */
export function RideMap({ detour = false, bikeRef, pathRef }: { detour?: boolean; bikeRef?: Ref<SVGGElement>; pathRef?: Ref<SVGPathElement> }) {
  return (
    <svg className="sf-map" viewBox="0 -45 360 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="rotate(-24 180 120)" fill="#17203a">
        {[-140, -60, 20, 100, 180, 260, 340, 420].flatMap((x, c) => [-154, -90, -26, 38, 102, 166, 230, 294, 358].map((y, r) => (
          <rect key={`${x}${y}`} x={x} y={y} width={(c + r) % 3 ? 64 : 48} height={48} rx="3" opacity={(c * 2 + r) % 4 ? 0.9 : 0.5} />
        )))}
      </g>
      <path d={ROUTE} fill="none" stroke="#0a4dff" strokeWidth="5" strokeLinecap="round" opacity={detour ? 0.45 : 1} strokeDasharray={detour ? '1 11' : undefined} />
      <path ref={pathRef} d={detour ? DETOUR : ROUTE} fill="none" stroke={detour ? '#ffb020' : '#7287ff'} strokeWidth="5" strokeLinecap="round" className="sf-travelled" />
      <circle cx="292" cy="40" r="8" fill="#fff" stroke="#0a4dff" strokeWidth="5" />
      <g ref={bikeRef} transform="translate(70 208)"><circle r="17" fill="#0a4dff" opacity=".28" /><circle r="8" fill="#fff" stroke="#0a4dff" strokeWidth="4" /></g>
    </svg>
  );
}

export function RideCard({ children }: { children?: ReactNode }) {
  return (
    <div className="sf-ride">
      <div className="sf-panel">
        <div className="sf-app"><img src="/images/fast-mode/logo-rapido.webp" alt="" /> Rapido · Bike</div>
        <div className="sf-eta">Drop in 15 mins</div>
        <div className="sf-link">On the way to {RIDE.drop}</div>
      </div>
      <div className="sf-panel sf-driver">
        <span className="sf-avatar">RK</span>
        <span><b>{RIDE.driver}</b><span>Black · Bike</span></span>
        <span className="sf-plate">{RIDE.plate}</span>
      </div>
      {children}
    </div>
  );
}

