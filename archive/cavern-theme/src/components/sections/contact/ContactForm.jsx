import { useRef, useState } from 'react';
import { profile } from '../../../data/profile';

const NEEDS = ['An internship or job', 'A website project', 'Something else'];

/** Writes the message for the visitor, then hands it to email or WhatsApp. */
export default function ContactForm() {
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  const onSubmit = (e) => {
    e.preventDefault();
    const via = e.nativeEvent.submitter?.dataset.send || 'email';
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') || '').trim();
    const business = String(data.get('business') || '').trim();
    const need = String(data.get('need') || 'Something else');
    const message = String(data.get('message') || '').trim();

    if (!name) {
      setError('Add your name so I know who to reply to.');
      nameRef.current?.focus();
      return;
    }
    setError('');

    const text = [
      `Hi ${profile.shortName},`,
      '',
      `I'm ${name}${business ? ` from ${business}` : ''}. I'm getting in touch about: ${need.toLowerCase()}.`,
      message ? `\n${message}` : '',
      '',
      'Thanks!',
    ].join('\n');

    if (via === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?phone=${profile.whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } else {
      const subject = `Hello from ${name}${business ? ` (${business})` : ''}`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }
  };

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <h2 className="form__title">Or send a quick message</h2>
      <label className="field">
        <span>Your name</span>
        <input ref={nameRef} name="name" type="text" autoComplete="name" required aria-invalid={error ? true : undefined} />
      </label>
      <label className="field">
        <span>Company or organisation (optional)</span>
        <input name="business" type="text" autoComplete="organization" />
      </label>
      <fieldset className="field">
        <legend>What is this about?</legend>
        <div className="chips">
          {NEEDS.map((n, i) => (
            <label key={n}>
              <input type="radio" name="need" value={n} defaultChecked={i === 0} />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>A few words about it</span>
        <textarea name="message" rows="4" placeholder="Tell me a little about it." />
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <div className="form__actions">
        <button className="btn btn--primary" type="submit" data-send="email">Send by email</button>
        <button className="btn btn--ghost" type="submit" data-send="whatsapp">Send on WhatsApp</button>
      </div>
      <p className="form__note">Both buttons open your email or WhatsApp app with your message filled in, ready to send.</p>
    </form>
  );
}
