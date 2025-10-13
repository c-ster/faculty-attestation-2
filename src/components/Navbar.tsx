import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Database, Github, Sparkles } from "lucide-react";
import { WhatIfMode } from "./WhatIfMode";

export const Navbar = () => {
  const [showWhatIf, setShowWhatIf] = useState(false);
  
  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-quantum flex items-center justify-center">
              <Database className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">AtomScope</h1>
              <p className="text-xs text-muted-foreground">Research Intelligence Platform</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <a href="#search" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Search
            </a>
            <a href="#dashboard" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Dashboard
            </a>
            <a href="#features" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Features
            </a>
            <a href="#about" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              About
            </a>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowWhatIf(true)}
              className="border-primary/30 hover:border-primary/50 hover:bg-primary/10"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              What-If Mode
            </Button>
            <Button variant="ghost" size="sm">
              <Github className="h-4 w-4" />
            </Button>
            <Button size="sm">Get Started</Button>
          </div>
        </div>
      </div>
    </nav>
    {showWhatIf && <WhatIfMode onClose={() => setShowWhatIf(false)} />}
    </>
  );
};
