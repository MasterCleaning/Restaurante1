import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Clock, Users, MessageSquare } from "lucide-react";

const reservationSchema = z.object({
  guest_name: z.string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome não pode exceder 100 caracteres"),
  guest_email: z.string()
    .trim()
    .email("E-mail inválido")
    .max(255, "E-mail muito longo"),
  guest_phone: z.string()
    .trim()
    .min(10, "Telefone deve ter pelo menos 10 dígitos")
    .max(20, "Telefone muito longo"),
  reservation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  reservation_time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
  number_of_guests: z.number()
    .int("Número de pessoas deve ser inteiro")
    .min(1, "Mínimo 1 pessoa")
    .max(20, "Máximo 20 pessoas"),
  special_requests: z.string()
    .max(1000, "Pedidos especiais limitados a 1000 caracteres")
    .optional()
});

const Reservations = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    reservation_date: "",
    reservation_time: "",
    number_of_guests: "",
    special_requests: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate input data
      const validatedData = reservationSchema.parse({
        guest_name: formData.guest_name.trim(),
        guest_email: formData.guest_email.trim(),
        guest_phone: formData.guest_phone.trim(),
        reservation_date: formData.reservation_date,
        reservation_time: formData.reservation_time,
        number_of_guests: parseInt(formData.number_of_guests),
        special_requests: formData.special_requests?.trim() || undefined
      });

      const { error } = await supabase
        .from('reservations')
        .insert([{
          guest_name: validatedData.guest_name,
          guest_email: validatedData.guest_email,
          guest_phone: validatedData.guest_phone,
          reservation_date: validatedData.reservation_date,
          reservation_time: validatedData.reservation_time,
          number_of_guests: validatedData.number_of_guests,
          special_requests: validatedData.special_requests
        }]);

      if (error) throw error;

      toast({
        title: "Reserva realizada com sucesso!",
        description: "Você receberá uma confirmação por e-mail em breve.",
      });

      setFormData({
        guest_name: "",
        guest_email: "",
        guest_phone: "",
        reservation_date: "",
        reservation_time: "",
        number_of_guests: "",
        special_requests: ""
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Dados inválidos",
          description: error.errors[0]?.message || "Por favor, verifique os campos do formulário.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro ao realizar reserva",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="font-serif text-5xl md:text-6xl font-bold mb-4">
              Reservar Mesa
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Garanta sua mesa em uma das experiências gastronômicas mais exclusivas de São Paulo
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <Card className="border-gold/20 animate-fade-up">
              <CardHeader>
                <CardTitle className="font-serif text-2xl">Dados da Reserva</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="guest_name">Nome Completo *</Label>
                    <Input
                      id="guest_name"
                      name="guest_name"
                      value={formData.guest_name}
                      onChange={handleChange}
                      required
                      placeholder="Seu nome completo"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="guest_email">E-mail *</Label>
                      <Input
                        id="guest_email"
                        name="guest_email"
                        type="email"
                        value={formData.guest_email}
                        onChange={handleChange}
                        required
                        placeholder="seu@email.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="guest_phone">Telefone *</Label>
                      <Input
                        id="guest_phone"
                        name="guest_phone"
                        type="tel"
                        value={formData.guest_phone}
                        onChange={handleChange}
                        required
                        placeholder="(11) 98765-4321"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="reservation_date" className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gold" />
                        Data *
                      </Label>
                      <Input
                        id="reservation_date"
                        name="reservation_date"
                        type="date"
                        value={formData.reservation_date}
                        onChange={handleChange}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reservation_time" className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gold" />
                        Horário *
                      </Label>
                      <Input
                        id="reservation_time"
                        name="reservation_time"
                        type="time"
                        value={formData.reservation_time}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="number_of_guests" className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gold" />
                      Número de Pessoas *
                    </Label>
                    <Input
                      id="number_of_guests"
                      name="number_of_guests"
                      type="number"
                      min="1"
                      max="20"
                      value={formData.number_of_guests}
                      onChange={handleChange}
                      required
                      placeholder="Quantas pessoas?"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="special_requests" className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-gold" />
                      Pedidos Especiais (Opcional)
                    </Label>
                    <Textarea
                      id="special_requests"
                      name="special_requests"
                      value={formData.special_requests}
                      onChange={handleChange}
                      placeholder="Restrições alimentares, celebrações especiais, etc."
                      rows={4}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gold hover:bg-gold-dark text-background font-semibold py-6 text-lg"
                  >
                    {loading ? "Processando..." : "Confirmar Reserva"}
                  </Button>

                  <p className="text-sm text-muted-foreground text-center">
                    * Campos obrigatórios. Você receberá uma confirmação por e-mail após a reserva.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Reservations;