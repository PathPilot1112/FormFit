import Hero from '@/components/Hero';
import LivePreview from '@/components/LivePreview';
import HowItWorks from '@/components/HowItWorks';
import ExamPresets from '@/components/ExamPresets';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Hero />
      <main className="flex-1">
        <LivePreview />
        <HowItWorks />
        <ExamPresets />
        <CTA />
      </main>
      <Footer />
    </>
  );
}