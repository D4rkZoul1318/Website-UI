import { useEffect } from 'react';
import { Nav } from './home/Nav';
import { ROUTES } from '../routes';

export function NotFound() {
  useEffect(() => { document.title = 'Frame not found, Sohum Bhatnagar'; }, []);

  return (
    <div className="camera-theme vf-home">
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main className="vf-notfound">
        <div className="vf-notfound-frame viewfinder-frame">
          <span className="tick-tr" aria-hidden="true"></span>
          <span className="tick-bl" aria-hidden="true"></span>
          <span className="vf-eyebrow">404</span>
          <h1 className="vf-section-title">Frame not found</h1>
          <p>Nothing was captured at this address. The link may be old or mistyped.</p>
          <div className="vf-notfound-links">
            <a href={ROUTES.home} className="vf-btn-solid">
              <span>Back to home</span><span className="arrow" aria-hidden="true">→</span>
            </a>
            <a href={ROUTES.explorations} className="vf-link-underline">See explorations</a>
          </div>
        </div>
      </main>
    </div>
  );
}
