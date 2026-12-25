import { useEffect } from 'react';
import { Nav } from './home/Nav';
import { ROUTES } from '../routes';
import { Icon } from './Icon';

export function NotFound() {
  useEffect(() => { document.title = 'Frame not found, Sohum Bhatnagar'; }, []);

  return (
    <div className="camera-theme vf-home">
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="main" className="vf-notfound">
        <div className="vf-notfound-frame viewfinder-frame">
          <span className="tick-tr" aria-hidden="true"></span>
          <span className="tick-bl" aria-hidden="true"></span>
          <span className="vf-eyebrow">404</span>
          <h1 className="vf-section-title">Frame not found</h1>
          <p>Nothing was captured at this address. The link may be old or mistyped.</p>
          <div className="vf-notfound-links">
            <a href={ROUTES.home} className="btn btn--solid">
              <span>Back to home</span><Icon name="arrow-right" />
            </a>
            <a href={ROUTES.explorations} className="link">See explorations</a>
          </div>
        </div>
      </main>
    </div>
  );
}
