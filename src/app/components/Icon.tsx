import arrowDown from '@phosphor-icons/core/bold/arrow-down-bold.svg?raw';
import arrowLeft from '@phosphor-icons/core/bold/arrow-left-bold.svg?raw';
import arrowRight from '@phosphor-icons/core/bold/arrow-right-bold.svg?raw';
import arrowUp from '@phosphor-icons/core/bold/arrow-up-bold.svg?raw';
import arrowUpRight from '@phosphor-icons/core/bold/arrow-up-right-bold.svg?raw';
import bellOff from '@phosphor-icons/core/bold/bell-slash-bold.svg?raw';
import check from '@phosphor-icons/core/bold/check-bold.svg?raw';
import clock from '@phosphor-icons/core/bold/clock-bold.svg?raw';
import close from '@phosphor-icons/core/bold/x-bold.svg?raw';
import menu from '@phosphor-icons/core/bold/list-bold.svg?raw';
import phone from '@phosphor-icons/core/bold/phone-bold.svg?raw';
import plus from '@phosphor-icons/core/bold/plus-bold.svg?raw';
import power from '@phosphor-icons/core/bold/power-bold.svg?raw';
import share from '@phosphor-icons/core/bold/export-bold.svg?raw';
import dot from '@phosphor-icons/core/fill/circle-fill.svg?raw';
import pause from '@phosphor-icons/core/fill/pause-fill.svg?raw';
import play from '@phosphor-icons/core/fill/play-fill.svg?raw';

/** Every icon on the site: Phosphor, bold for lines and fill for solid shapes.
    Only the files listed here are bundled. */
const ICONS = {
  'arrow-down': arrowDown, 'arrow-left': arrowLeft, 'arrow-right': arrowRight, 'arrow-up': arrowUp, 'arrow-up-right': arrowUpRight,
  'bell-off': bellOff, check, clock, close, dot, menu, pause, phone, play, plus, power, share,
};
export type IconName = keyof typeof ICONS;

const paths = Object.fromEntries(Object.entries(ICONS).map(([name, svg]) => [name, svg.replace(/<\/?svg[^>]*>/g, '')]));

/** Decoration only: the words or aria-label beside it carry the meaning. Size,
    alignment and the arrows' hover movement are set in styles/actions.css. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className={`icon icon--${name}${name.startsWith('arrow-') ? ' arrow' : ''}`} viewBox="0 0 256 256" fill="currentColor"
      aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: paths[name] }}
    />
  );
}
