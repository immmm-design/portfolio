import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import Experience from '@/components/Experience';
import WeldCell from '@/components/WeldCell';
import Projects from '@/components/Projects';
import ProductPhilosophy from '@/components/ProductPhilosophy';
import About from '@/components/About';
import SkillsAndEducation from '@/components/SkillsAndEducation';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Navigation />
      <main>
        <Hero />
        <Experience />
        <WeldCell />
        <Projects />
        <ProductPhilosophy />
        <About />
        <SkillsAndEducation />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
