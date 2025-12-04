import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { InteractiveInterferometer } from "@/components/InteractiveInterferometer";
import { SearchInterface } from "@/components/SearchInterface";
import { Dashboard } from "@/components/Dashboard";
import { ScrapingControl } from "@/components/ScrapingControl";
import { ScrapingJobsList } from "@/components/ScrapingJobsList";
import { Footer } from "@/components/Footer";
import { SourceConfiguration } from "@/components/SourceConfiguration";
import { ScrapingSourceManager } from "@/components/ScrapingSourceManager";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16">
        <Hero />
        <section id="features">
          <Features />
        </section>
        <section id="interferometer">
          <InteractiveInterferometer />
        </section>
        <section id="search">
          <SearchInterface />
        </section>
        <section id="dashboard">
          <Dashboard />
        </section>
        <section id="scraping" className="py-16 px-4">
          <div className="container max-w-6xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-center mb-8">Data Collection</h2>
            <ScrapingSourceManager />
            <SourceConfiguration />
            <ScrapingControl />
            <ScrapingJobsList />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
