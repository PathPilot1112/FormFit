import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import ExamPresets from '@/components/ExamPresets';
import Pricing from '@/components/Pricing';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Hero />
      <main className="flex-1">
        <HowItWorks />
        <ExamPresets />
        <Pricing />
        <CTA />
      </main>
      <Footer />
    </>
  );
}