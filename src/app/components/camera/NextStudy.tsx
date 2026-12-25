import { Icon } from '../Icon';

/** The card that ends a case study and leads to the next one. */
export function NextStudy({ name, line, href, image, wide = false }: { name: string; line: string; href: string; image: string; wide?: boolean }) {
  return (
    <section className="section section--tight bg-paper" aria-labelledby="next-study">
      <div className="wrap-wide"><div className={`fm-next${wide ? ' is-wide' : ''}`}>
        <a href={href} className="media-frame fm-next-media" tabIndex={-1} aria-hidden="true">
          <img src={image} alt="" loading="lazy" decoding="async" />
        </a>
        <div>
          <h2 id="next-study">Next: {name}</h2>
          <p className="lede">{line}</p>
          <a className="btn" href={href}>View case study <span className="sr-only">of {name}</span><Icon name="arrow-right" /></a>
        </div>
      </div></div>
    </section>
  );
}
