import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
}

const Menu = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const { data, error } = await supabase
          .from("menu_items")
          .select("id, name, description, price, category, image_url")
          .order("category", { ascending: true })
          .order("sort_order", { ascending: true, nullsFirst: true })
          .order("name", { ascending: true });

        if (error) throw error;
        setMenuItems(data ?? []);
      } catch (fetchError: any) {
        setError(fetchError.message ?? "Não foi possível carregar o cardápio.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, []);

  const sections = useMemo(() => {
    const grouped = menuItems.reduce((acc, item) => {
      const key = item.category || "Outros";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);

    return Object.entries(grouped);
  }, [menuItems]);

  const formatPrice = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    }).format(value);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="font-serif text-5xl md:text-6xl font-bold mb-4">
              Nosso Menu
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Uma seleção refinada de pratos elaborados com ingredientes premium e técnicas gastronômicas de excelência
            </p>
          </div>

          <div className="max-w-5xl mx-auto space-y-16">
            {loading && (
              <p className="text-center text-muted-foreground animate-pulse">
                Carregando cardápio...
              </p>
            )}

            {error && (
              <Card className="border-destructive/40 bg-destructive/10">
                <CardContent className="p-6 text-center text-destructive">
                  {error}
                </CardContent>
              </Card>
            )}

            {!loading && !error && sections.length === 0 && (
              <Card className="border-muted">
                <CardContent className="p-6 text-center text-muted-foreground">
                  Nenhum item cadastrado no momento.
                </CardContent>
              </Card>
            )}

            {!loading &&
              !error &&
              sections.map(([sectionTitle, items]) => (
                <div key={sectionTitle} className="animate-fade-up">
                  <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-8 text-accent">
                    {sectionTitle}
                  </h2>

                  <div className="space-y-6">
                    {items.map((item) => (
                      <Card
                        key={item.id}
                        className="border-gold/20 hover:shadow-lg transition-all duration-300 hover:border-gold/40"
                      >
                        <CardContent className="p-6">
                          <div className="flex flex-col md:flex-row gap-6">
                            <div className="md:w-48 h-48 rounded-lg overflow-hidden flex-shrink-0 bg-muted/30 flex items-center justify-center">
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-sm text-muted-foreground">
                                  Imagem não disponível
                                </span>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-3">
                                <h3 className="font-serif text-xl font-semibold">
                                  {item.name}
                                </h3>
                                <span className="font-semibold text-gold text-lg flex-shrink-0 ml-4">
                                  {formatPrice(item.price)}
                                </span>
                              </div>
                              {item.description && (
                                <p className="text-muted-foreground">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          <div className="text-center mt-16 p-6 bg-muted/30 rounded-lg">
            <p className="text-sm text-muted-foreground">
              * Os preços e disponibilidade dos pratos podem variar. Menu sujeito a alterações conforme a sazonalidade dos ingredientes.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Menu;