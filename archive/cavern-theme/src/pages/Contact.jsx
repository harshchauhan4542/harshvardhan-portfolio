import { useRef } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReveal } from '../hooks/useReveal';
import ContactSection from '../components/sections/contact/ContactSection';

export default function Contact() {
  const root = useRef(null);
  usePageMeta('Contact', 'Get in touch with Harshvardhan Singh Chauhan about internships, roles, collaborations or a website.');
  useReveal(root);
  return (
    <div ref={root}>
      <ContactSection />
    </div>
  );
}
