import { useRef } from 'react';
import { useHeroIntro } from '../../../hooks/useHeroIntro';
import EnvSection from '../../game/EnvSection';
import CavernScene from '../../game/CavernScene';
import Relic from '../../game/Relic';
import Channels from './Channels';
import ContactForm from './ContactForm';

export default function ContactSection() {
  const root = useRef(null);
  useHeroIntro(root);
  return (
    <EnvSection className="contact" id="contact" area="post" seed={1090} top={false}>
      <CavernScene seed={41} light={[300, 760]} shade="center" />
      <div className="wrap contact__grid" ref={root}>
        <div className="contact__intro">
          <h1 className="contact__title" data-hero-title>Let's talk.</h1>
          <p className="contact__lead" data-hero-fade>
            Internships, roles, collaborations or a website for your business: send a message. I usually reply within a day.
          </p>
          <div data-hero-fade><Channels /></div>
        </div>
        <div data-hero-fade><ContactForm /></div>
      </div>
      <Relic id="r5" style={{ left: '3%', bottom: '16%' }} />
    </EnvSection>
  );
}
