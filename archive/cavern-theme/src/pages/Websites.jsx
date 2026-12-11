import { useRef } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReveal } from '../hooks/useReveal';
import WebsitesHero from '../components/sections/websites/WebsitesHero';
import CaseStudies from '../components/sections/websites/CaseStudies';
import Concepts from '../components/sections/websites/Concepts';
import BigLine from '../components/ui/BigLine';

export default function Websites() {
  const root = useRef(null);
  usePageMeta('Projects', 'Product case studies (Pinpitch, CampusFest Growth Center, Aangan) and concept websites designed and built by Harshvardhan Singh Chauhan across AI, fintech, healthcare, travel, food, interiors and education.');
  useReveal(root);
  return (
    <div ref={root}>
      <WebsitesHero />
      <CaseStudies />
      <Concepts />
      <BigLine />
    </div>
  );
}
