import { Database, Github, Mail } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-card border-t border-border/50 py-12">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-quantum flex items-center justify-center">
                <Database className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-bold text-foreground">AtomScope</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Accelerating global atom interferometry research through intelligent discovery and analysis.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Search Papers</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Dashboard</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">API Access</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Research Blog</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Methodology Guide</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Partnerships</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Open Datasets</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-lg bg-muted hover:bg-muted/70 flex items-center justify-center transition-colors">
                <Github className="h-4 w-4 text-foreground" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-muted hover:bg-muted/70 flex items-center justify-center transition-colors">
                <Mail className="h-4 w-4 text-foreground" />
              </a>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              © 2025 AtomScope. Built for the global quantum sensing community.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
