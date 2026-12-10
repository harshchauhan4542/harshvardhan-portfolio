import { useState } from 'react';
import { profile } from '../../../data/profile';

/** Direct ways to reach me: email, phone and WhatsApp, LinkedIn, resume. */
export default function Channels() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <>
      <ul className="channels">
        <li className="channel">
          <span className="channel__label">Email</span>
          <a className="channel__value" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="channel__action" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
        </li>
        <li className="channel">
          <span className="channel__label">Phone</span>
          <a className="channel__value" href={profile.phoneHref}>{profile.phone}</a>
          <a className="channel__action" href={profile.whatsapp} target="_blank" rel="noopener">WhatsApp</a>
        </li>
        <li className="channel">
          <span className="channel__label">LinkedIn</span>
          <a className="channel__value" href={profile.linkedin.url} target="_blank" rel="noopener">{profile.linkedin.handle}</a>
          <a className="channel__action" href={profile.linkedin.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">Open</a>
        </li>
        <li className="channel">
          <span className="channel__label">Resume</span>
          <a className="channel__value" href={profile.resume} target="_blank" rel="noopener">View my resume (PDF)</a>
          <a className="channel__action" href={profile.resume} download>Download</a>
        </li>
      </ul>
      <p className="sr-only" aria-live="polite">{copied ? 'Email address copied' : ''}</p>
    </>
  );
}
