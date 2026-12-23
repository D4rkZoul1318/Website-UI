import { ToolLogo, type LogoName } from './ToolLogo';

const TOOLS: LogoName[] = ['Figma', 'Maya', 'Blender', 'Unreal Engine', 'Claude', 'Gemini', 'ChatGPT', 'Git', 'Vercel'];

const STEP = 360 / TOOLS.length;

/** Toolkit-list labels already represented as logos on the wheel, so the
 * Skills & Tools section further down can skip them and avoid duplicates. */
export const WHEEL_TOOL_NAMES: string[] = TOOLS;

/** The main tools, shown
 * orbiting a spinning wheel — same aperture-spin rotation used by the
 * old hero dial, with each logo counter-rotating to stay upright as it
 * travels around the circle. */
export function ToolsWheel() {
  return (
    <div className="tools-wheel">
      <div className="tools-wheel-track">
        {TOOLS.map((tool, i) => (
          <div
            className="tools-wheel-item"
            key={tool}
            style={{ transform: `rotate(${i * STEP}deg) translateY(-96px) rotate(${-i * STEP}deg)` }}
          >
            <div className="tools-wheel-item-inner">
              <ToolLogo name={tool} decorative />
              <span>{tool === 'Unreal Engine' ? 'Unreal' : tool}</span>
            </div>
          </div>
        ))}
      </div>
      <span className="tools-wheel-center" />
    </div>
  );
}
