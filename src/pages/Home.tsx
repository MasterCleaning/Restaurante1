import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import heroImage from "@/assets/hero-restaurant.jpg";
import dishBeef from "@/assets/dish-beef.jpg";
import dishSeafood from "@/assets/dish-seafood.jpg";
import dishDessert from "@/assets/dish-dessert.jpg";
import { ChefHat, Award, Sparkles } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden mt-16">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-black/60" />
        </div>
        
        <div className="relative z-10 text-center px-4 animate-fade-in">
          <h1 className="font-serif text-5xl md:text-7xl font-bold text-cream mb-6">
            Le Gourmet
          </h1>
          <p className="text-xl md:text-2xl text-cream/90 mb-8 max-w-2xl mx-auto">
            Uma experiência gastronômica que transcende o paladar
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/reservas">
              <Button size="lg" className="bg-gold hover:bg-gold-dark text-background font-semibold px-8 py-6 text-lg">
                Reservar Mesa
              </Button>
            </Link>
            <Link to="/menu">
              <Button size="lg" variant="outline" className="bg-transparent border-cream text-cream hover:bg-cream hover:text-background px-8 py-6 text-lg">
                Ver Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-gold/20 bg-card hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8 text-center">
                <ChefHat className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold mb-2">Chef Renomado</h3>
                <p className="text-muted-foreground">
                  Comandado por um chef premiado internacionalmente com técnicas refinadas
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-gold/20 bg-card hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8 text-center">
                <Award className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold mb-2">Prêmios & Reconhecimento</h3>
                <p className="text-muted-foreground">
                  Estrela Michelin e múltiplos prêmios de excelência gastronômica
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-gold/20 bg-card hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8 text-center">
                <Sparkles className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold mb-2">Experiência Única</h3>
                <p className="text-muted-foreground">
                  Ambiente sofisticado e atendimento impecável para momentos inesquecíveis
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-up">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              Destaques do Menu
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Pratos exclusivos criados com ingredientes selecionados e técnicas refinadas
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square">
                <img 
                  src={dishBeef} 
                  alt="Filé Mignon com Trufa" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2">Filé Mignon com Trufa Negra</h3>
              <p className="text-muted-foreground text-sm">
                Filé mignon ao ponto com redução de vinho do porto e lâminas de trufa negra
              </p>
            </div>
            
            <div className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square">
                <img 
                  src={dishSeafood} 
                  alt="Lagosta Grelhada" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2">Lagosta Grelhada com Caviar</h3>
              <p className="text-muted-foreground text-sm">
                Lagosta fresca grelhada servida com caviar beluga e microgreens
              </p>
            </div>
            
            <div className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-lg mb-4 aspect-square">
                <img 
                  src={dishDessert} 
                  alt="Soufflé de Chocolate" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2">Soufflé de Chocolate Belga</h3>
              <p className="text-muted-foreground text-sm">
                Soufflé quente com chocolate belga 70% cacau e folha de ouro comestível
              </p>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <Link to="/menu">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-background">
                Ver Menu Completo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-black text-cream">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">
            Reserve Sua Mesa
          </h2>
          <p className="text-xl text-cream/80 mb-8 max-w-2xl mx-auto">
            Garanta uma experiência gastronômica inesquecível em um dos restaurantes mais exclusivos da cidade
          </p>
          <Link to="/reservas">
            <Button size="lg" className="bg-gold hover:bg-gold-dark text-background font-semibold px-10 py-6 text-lg">
              Fazer Reserva Agora
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;