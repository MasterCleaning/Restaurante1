import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Header = () => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="font-serif text-2xl font-bold text-foreground hover:text-accent transition-colors">
          Le Gourmet
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          <Link 
            to="/" 
            className={`text-sm font-medium transition-colors hover:text-accent ${
              isActive('/') ? 'text-accent' : 'text-muted-foreground'
            }`}
          >
            Início
          </Link>
          <Link 
            to="/sobre" 
            className={`text-sm font-medium transition-colors hover:text-accent ${
              isActive('/sobre') ? 'text-accent' : 'text-muted-foreground'
            }`}
          >
            Sobre
          </Link>
          <Link 
            to="/menu" 
            className={`text-sm font-medium transition-colors hover:text-accent ${
              isActive('/menu') ? 'text-accent' : 'text-muted-foreground'
            }`}
          >
            Menu
          </Link>
          <Link 
            to="/contato" 
            className={`text-sm font-medium transition-colors hover:text-accent ${
              isActive('/contato') ? 'text-accent' : 'text-muted-foreground'
            }`}
          >
            Contato
          </Link>
        </div>
        
        <div className="flex items-center gap-3">
          <Link to="/auth">
            <Button variant="outline" className="border-accent text-accent hover:bg-accent hover:text-background font-medium">
              Admin
            </Button>
          </Link>
          <Link to="/reservas">
            <Button className="bg-accent hover:bg-accent/90 text-background font-medium">
              Reservar Mesa
            </Button>
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Header;