import { useRef, useState, type FormEvent } from 'react';

// Web3Forms access keys are meant to be used client-side (web3forms.com/docs) — not a secret.
const WEB3FORMS_ACCESS_KEY = '3b4ef07f-74f7-45d1-a1ec-3579c5701eb8';

type Status = 'idle' | 'sending' | 'success' | 'error';

export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const sending = useRef(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (sending.current || data.get('botcheck')) return;
    sending.current = true;
    data.set('access_key', WEB3FORMS_ACCESS_KEY);
    data.set('subject', 'New message from sohumbhatnagar.com');

    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(15000),
      });
      const result = await res.json();
      if (result.success) {
        setStatus('success');
        form.reset();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    } finally {
      sending.current = false;
    }
  }

  return (
    <div className="contact-box" data-testid="contact-box">
      <span className="contact-box-label">Send a message</span>
      <form className="contact-form" onSubmit={handleSubmit} data-testid="contact-form">
        <input
          type="checkbox"
          name="botcheck"
          className="contact-honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        <div className="contact-form-row">
          <label>Name <input type="text" name="name" autoComplete="name" pattern=".*\S.*" title="Enter your name" required readOnly={status === 'sending'} /></label>
          <label>Email <input type="email" name="email" autoComplete="email" required readOnly={status === 'sending'} /></label>
        </div>
        <label>Message
        <textarea
          name="message"
          placeholder="What are you building?"
          onInput={(e) => e.currentTarget.setCustomValidity(e.currentTarget.value && !e.currentTarget.value.trim() ? 'Write a short message first.' : '')}
          required
          rows={4}
          readOnly={status === 'sending'}
        />
        </label>
        <div className="contact-form-footer">
          <button type="submit" className="btn btn--accent" aria-disabled={status === 'sending'} data-testid="contact-submit">
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          {/* Always in the page, so screen readers announce what appears in it. */}
          <div role="status">
            {status === 'success' && (
              <span className="contact-status contact-status--ok" data-testid="contact-status-ok">
                Sent. I&rsquo;ll get back to you soon.
              </span>
            )}
            {status === 'error' && (
              <span className="contact-status contact-status--err" data-testid="contact-status-error">
                Your message didn’t send. Email <a href="mailto:sohum1311@gmail.com">sohum1311@gmail.com</a> instead.
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
