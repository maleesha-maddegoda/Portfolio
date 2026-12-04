import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Toolkit from "@/components/Toolkit";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Achievements from "@/components/Achievements";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import ClientVeeBot from "@/components/ClientVeeBot";
import SideRails from "@/components/SideRails";
import MobileBottomNav from "@/components/MobileBottomNav";
import { SHOW_ACHIEVEMENTS } from "@/lib/sections";
import { minorProjects } from "@/data/portfolio";

export default function Home() {
  return (
    <main
      id="main-content"
      className="bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden relative min-h-screen transition-colors duration-300"
    >
      <div className="relative z-10">
        <Nav />
        <section id="home">
          <Hero />
        </section>
        <About />
        <Projects initialProjects={minorProjects} />
        <Toolkit />
        <Experience />
        {SHOW_ACHIEVEMENTS && <Achievements />}
        <Certifications />
        <Contact />
      </div>

      {/* Fixed side account & email rails */}
      <SideRails />

      {/* MAVIX, the interactive portfolio guide (bottom-right) */}
      <ClientVeeBot />

      {/* Mobile-only floating glassmorphism bottom navigation (< 768px) */}
      <MobileBottomNav />
    </main>
  );
}
