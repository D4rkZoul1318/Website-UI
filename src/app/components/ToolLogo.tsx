/** Makers' own marks, in /images/logos. ZBrush, Reaper and Google Stitch are
 * missing on purpose: no genuine artwork was available, so they stay as text. */
const LOGOS = {
  Figma: 'figma',
  Photoshop: 'photoshop',
  'Substance Painter': 'substance-painter',
  Maya: 'maya',
  Blender: 'blender',
  'Unreal Engine': 'unreal-engine',
  Claude: 'claude',
  'Claude Code': 'claude-code',
  Gemini: 'gemini',
  ChatGPT: 'chatgpt',
  Git: 'git',
  Vercel: 'vercel',
  Runway: 'runway',
} as const;

export type LogoName = keyof typeof LOGOS;

export const hasLogo = (name: string): name is LogoName => name in LOGOS;

/** Pass `decorative` when the tool's name is written beside the logo. */
export function ToolLogo({ name, decorative = false }: { name: LogoName; decorative?: boolean }) {
  return (
    <img
      className="tool-logo" src={`/images/logos/${LOGOS[name]}.svg`} width={24} height={24}
      alt={decorative ? '' : name} title={decorative ? undefined : name}
    />
  );
}

/** A logo standing in for the tool's name. `note` is the part a logo can't say,
 * such as which Figma product it was. */
export function Tool({ name, note }: { name: LogoName; note?: string }) {
  return <span className="tool"><ToolLogo name={name} />{note && <span>{note}</span>}</span>;
}
