import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { Projects } from '../components/Projects';
import { Skills } from '../components/Skills';
import { About } from '../components/About';
import { Contact } from '../components/Contact';
import { Footer } from '../components/Footer';

interface HomePageProps {
  onOpenAdmin: () => void;
}

export function HomePage({ onOpenAdmin }: HomePageProps) {
  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F2F4F7]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#F2F4F7] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#0B0C0E]"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <Hero />
        <Projects />
        <Skills />
        <About />
        <Contact />
      </main>

      <Footer onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
