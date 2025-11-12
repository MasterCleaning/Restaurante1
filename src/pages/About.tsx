import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Award, Heart, Users } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="font-serif text-5xl md:text-6xl font-bold mb-4">
              Nossa História
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Uma jornada de paixão, excelência e dedicação à alta gastronomia
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-12">
            <div className="prose prose-lg max-w-none animate-fade-up">
              <p className="text-lg leading-relaxed text-muted-foreground mb-6">
                Fundado em 2010, o <span className="text-gold font-semibold">Le Gourmet</span> nasceu do sonho de criar 
                um espaço onde a alta gastronomia encontra a hospitalidade genuína. Sob a direção do renomado 
                Chef Philippe Laurent, o restaurante rapidamente se estabeleceu como referência em culinária 
                refinada.
              </p>
              
              <p className="text-lg leading-relaxed text-muted-foreground mb-6">
                Nossa filosofia é simples: utilizar apenas ingredientes da mais alta qualidade, muitos deles 
                importados diretamente da França e Itália, combinados com produtos locais cuidadosamente 
                selecionados. Cada prato é uma obra de arte, elaborado com técnicas clássicas e um toque 
                contemporâneo que surpreende os paladares mais exigentes.
              </p>
              
              <p className="text-lg leading-relaxed text-muted-foreground">
                O ambiente foi projetado para proporcionar uma experiência completa: iluminação suave, 
                decoração elegante e um serviço atento aos mínimos detalhes. Nossa adega conta com mais 
                de 300 rótulos cuidadosamente selecionados para harmonizar perfeitamente com nosso menu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              <div className="text-center p-6 rounded-lg bg-muted/30 animate-fade-up">
                <Award className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-2xl font-bold mb-2">Estrela Michelin</h3>
                <p className="text-muted-foreground">Premiado desde 2015</p>
              </div>
              
              <div className="text-center p-6 rounded-lg bg-muted/30 animate-fade-up">
                <Heart className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-2xl font-bold mb-2">Paixão</h3>
                <p className="text-muted-foreground">Dedicação em cada detalhe</p>
              </div>
              
              <div className="text-center p-6 rounded-lg bg-muted/30 animate-fade-up">
                <Users className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-serif text-2xl font-bold mb-2">50mil+</h3>
                <p className="text-muted-foreground">Clientes satisfeitos</p>
              </div>
            </div>

            <div className="mt-16 p-8 bg-black text-cream rounded-lg animate-fade-up">
              <h2 className="font-serif text-3xl font-bold mb-4 text-gold">Chef Philippe Laurent</h2>
              <p className="text-lg leading-relaxed mb-4">
                Formado no prestigiado Le Cordon Bleu em Paris, Chef Philippe passou 15 anos aprimorando 
                suas técnicas em restaurantes estrelados pela Europa antes de se estabelecer no Brasil. 
                Sua cozinha combina tradição francesa com ingredientes brasileiros, criando experiências 
                gastronômicas únicas e memoráveis.
              </p>
              <p className="text-lg leading-relaxed">
                "Minha missão é criar não apenas refeições, mas momentos inesquecíveis. Cada prato conta 
                uma história, evoca emoções e celebra a arte da gastronomia." - Chef Philippe Laurent
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;