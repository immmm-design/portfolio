import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import Experience from '@/components/Experience';
import Projects from '@/components/Projects';
import ProductPhilosophy from '@/components/ProductPhilosophy';
import About from '@/components/About';
import SkillsAndEducation from '@/components/SkillsAndEducation';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <Hero />
      <Experience />
      <Projects />
      <ProductPhilosophy />
      <About />
      <SkillsAndEducation />
      <Contact />
      <Footer />
      <BackToTop />
    </main>
  );
}
