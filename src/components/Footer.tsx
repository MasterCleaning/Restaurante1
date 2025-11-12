import { MapPin, Phone, Mail, Clock } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-black text-cream py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="font-serif text-2xl font-bold text-gold mb-4">Le Gourmet</h3>
            <p className="text-sm text-muted-foreground">
              Uma experiência gastronômica única onde cada prato conta uma história de sabor e elegância.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-lg mb-4">Contato</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  Av. Paulista, 1000 - Bela Vista<br />
                  São Paulo, SP 01310-100
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gold flex-shrink-0" />
                <p className="text-sm text-muted-foreground">(11) 3456-7890</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gold flex-shrink-0" />
                <p className="text-sm text-muted-foreground">contato@legourmet.com.br</p>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-lg mb-4">Horário de Funcionamento</h4>
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p>Terça a Sábado: 19h - 23h</p>
                  <p>Domingo: 12h - 16h</p>
                  <p className="mt-2 text-gold">Fechado às segundas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border/20 mt-12 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Le Gourmet. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;