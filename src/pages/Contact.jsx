import { useRef } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import PageHead from '../components/ui/PageHead';
import Channels from '../components/contact/Channels';
import ContactForm from '../components/contact/ContactForm';

export default function Contact() {
  const root = useRef(null);
  usePageMeta('Contact', 'Get in touch with Harshvardhan Singh Chauhan about internships, roles, collaborations or a website.');
  useMotion(root);
  return (
    <div ref={root}>
      <PageHead shape="paperPlane" title="Let's talk.">
        Internships, roles, collaborations or a website for your business. I usually reply within a day.
      </PageHead>
      <div className="wrap contact" data-hero-fade="">
        <ContactForm />
        <div className="contact__direct"><h2>Reach me directly</h2><Channels /></div>
      </div>
    </div>
  );
}
