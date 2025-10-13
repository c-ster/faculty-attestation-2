import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { SearchInterface } from "@/components/SearchInterface";
import { Dashboard } from "@/components/Dashboard";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16">
        <Hero />
        <section id="features">
          <Features />
        </section>
        <section id="search">
          <SearchInterface />
        </section>
        <section id="dashboard">
          <Dashboard />
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
