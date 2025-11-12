import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LogOut, Calendar, Clock, Users, Mail, Phone, Trash2, PlusCircle, Edit3, ImagePlus, MessageCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Reservation {
  id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  reservation_date: string;
  reservation_time: string;
  number_of_guests: number;
  special_requests: string | null;
  status: string;
  created_at: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  image_path: string | null;
  sort_order: number | null;
  created_at: string;
  updated_at: string;
}

const MENU_IMAGE_BUCKET = "menu-images";

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    sort_order: "",
  });
  const [menuImageFile, setMenuImageFile] = useState<File | null>(null);
  const [menuSaving, setMenuSaving] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    sort_order: "",
  });
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchReservations();
    fetchMenuItems();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    // Verify user is an admin by checking admin_profiles table
    const { data: adminProfile, error } = await supabase
      .from('admin_profiles')
      .select('id')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error || !adminProfile) {
      // Try to create first admin if table is empty
      const { data: isFirstAdmin } = await supabase.rpc('create_first_admin', {
        _user_id: session.user.id,
        _full_name: session.user.email?.split('@')[0] || 'Admin'
      });

      if (!isFirstAdmin) {
        toast({
          title: "Acesso negado",
          description: "Você não tem permissão para acessar o painel administrativo.",
          variant: "destructive",
        });
        navigate("/");
      }
    }
  };

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: false })
        .order('reservation_time', { ascending: false });

      if (error) throw error;
      setReservations(data || []);
    } catch (error: any) {
      toast({
        title: "Erro ao carregar reservas",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setMenuLoading(true);
      setMenuError(null);

      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .order("category", { ascending: true })
        .order("sort_order", { ascending: true, nullsFirst: true })
        .order("name", { ascending: true });

      if (error) throw error;
      setMenuItems(data ?? []);
    } catch (error: any) {
      setMenuError(error.message ?? "Não foi possível carregar os itens do cardápio.");
    } finally {
      setMenuLoading(false);
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    }).format(value);

  const buildWhatsAppLink = (reservation: Reservation) => {
    const digits = reservation.guest_phone.replace(/\D+/g, "");
    if (!digits) {
      return null;
    }

    const nationalNumber = digits.startsWith("55") ? digits : `55${digits}`;
    const formattedDate = new Date(reservation.reservation_date).toLocaleDateString("pt-BR");
    const message = `Olá ${reservation.guest_name}, tudo bem? Sua reserva para ${formattedDate} às ${reservation.reservation_time} está confirmada pelo Le Gourmet.`;

    return `https://wa.me/${nationalNumber}?text=${encodeURIComponent(message)}`;
  };

  const parsePriceInput = (value: string) => {
    if (!value) return NaN;
    return Number(value.replace(/\./g, "").replace(",", "."));
  };

  const generateImagePath = (file: File) => {
    const extension = file.name.split(".").pop();
    const safeExtension = extension ? `.${extension}` : "";
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

    return `menu/${id}${safeExtension}`;
  };

  const uploadMenuImage = async (file: File, previousPath?: string | null) => {
    const filePath = generateImagePath(file);

    const { error: uploadError } = await supabase.storage
      .from(MENU_IMAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) {
      throw uploadError;
    }

    if (previousPath) {
      await supabase.storage.from(MENU_IMAGE_BUCKET).remove([previousPath]);
    }

    const { data: publicUrlData } = supabase.storage.from(MENU_IMAGE_BUCKET).getPublicUrl(filePath);

    return {
      image_url: publicUrlData.publicUrl,
      image_path: filePath,
    };
  };

  const handleCreateMenuItem = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMenuSaving(true);

    try {
      const priceValue = parsePriceInput(menuForm.price);

      if (Number.isNaN(priceValue)) {
        throw new Error("Informe um preço válido.");
      }

      let imageData: { image_url: string; image_path: string } | null = null;

      if (menuImageFile) {
        imageData = await uploadMenuImage(menuImageFile);
      }

      const { error } = await supabase.from("menu_items").insert({
        name: menuForm.name.trim(),
        description: menuForm.description.trim() || null,
        price: priceValue,
        category: menuForm.category.trim(),
        sort_order: menuForm.sort_order ? Number(menuForm.sort_order) : null,
        image_url: imageData?.image_url ?? null,
        image_path: imageData?.image_path ?? null,
      });

      if (error) throw error;

      toast({
        title: "Prato adicionado!",
        description: `${menuForm.name} foi incluído ao cardápio.`,
      });

      setMenuForm({
        name: "",
        description: "",
        price: "",
        category: "",
        sort_order: "",
      });
      setMenuImageFile(null);

      await fetchMenuItems();
    } catch (error: any) {
      toast({
        title: "Erro ao adicionar prato",
        description: error.message ?? "Tente novamente em instantes.",
        variant: "destructive",
      });
    } finally {
      setMenuSaving(false);
    }
  };

  const handleStartEdit = (item: MenuItem) => {
    setEditingItemId(item.id);
    setEditForm({
      name: item.name,
      description: item.description ?? "",
      price: item.price.toString(),
      category: item.category,
      sort_order: item.sort_order !== null ? item.sort_order.toString() : "",
    });
    setEditImageFile(null);
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditImageFile(null);
  };

  const handleUpdateMenuItem = async (event: React.FormEvent<HTMLFormElement>, itemId: string) => {
    event.preventDefault();
    const item = menuItems.find((menuItem) => menuItem.id === itemId);
    if (!item) return;

    setEditSaving(true);

    try {
      const priceValue = parsePriceInput(editForm.price);

      if (Number.isNaN(priceValue)) {
        throw new Error("Informe um preço válido.");
      }

      let imagePayload: { image_url: string; image_path: string } | undefined;

      if (editImageFile) {
        imagePayload = await uploadMenuImage(editImageFile, item.image_path);
      }

      const updates: Record<string, string | number | null> = {
        name: editForm.name.trim(),
        description: editForm.description.trim() || null,
        price: priceValue,
        category: editForm.category.trim(),
        sort_order: editForm.sort_order ? Number(editForm.sort_order) : null,
      };

      if (imagePayload) {
        updates.image_url = imagePayload.image_url;
        updates.image_path = imagePayload.image_path;
      }

      const { error } = await supabase.from("menu_items").update(updates).eq("id", itemId);

      if (error) throw error;

      toast({
        title: "Prato atualizado!",
        description: `${editForm.name} foi atualizado com sucesso.`,
      });

      setEditingItemId(null);
      setEditImageFile(null);

      await fetchMenuItems();
    } catch (error: any) {
      toast({
        title: "Erro ao atualizar prato",
        description: error.message ?? "Tente novamente em instantes.",
        variant: "destructive",
      });
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeleteMenuItem = async (item: MenuItem) => {
    try {
      if (item.image_path) {
        await supabase.storage.from(MENU_IMAGE_BUCKET).remove([item.image_path]);
      }

      const { error } = await supabase.from("menu_items").delete().eq("id", item.id);

      if (error) throw error;

      toast({
        title: "Prato removido",
        description: `${item.name} foi removido do cardápio.`,
      });

      await fetchMenuItems();
    } catch (error: any) {
      toast({
        title: "Erro ao remover prato",
        description: error.message ?? "Tente novamente em instantes.",
        variant: "destructive",
      });
    }
  };

  const menuSections = useMemo(() => {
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('reservations')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Status atualizado!",
        description: `Reserva marcada como ${newStatus === 'confirmed' ? 'confirmada' : 'cancelada'}.`,
      });

      fetchReservations();
    } catch (error: any) {
      toast({
        title: "Erro ao atualizar status",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('reservations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Reserva excluída",
        description: "A reserva foi removida com sucesso.",
      });

      fetchReservations();
    } catch (error: any) {
      toast({
        title: "Erro ao excluir reserva",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-yellow-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmada';
      case 'cancelled':
        return 'Cancelada';
      default:
        return 'Pendente';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border py-4 sticky top-0 z-50">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="font-serif text-2xl font-bold">Painel Administrativo</h1>
            <p className="text-sm text-muted-foreground">Le Gourmet</p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="gap-2">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Reservas</h2>
          <p className="text-muted-foreground">
            Total de {reservations.length} reserva{reservations.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid gap-6">
          {reservations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Nenhuma reserva encontrada.</p>
              </CardContent>
            </Card>
          ) : (
            reservations.map((reservation) => {
              const whatsappLink = buildWhatsAppLink(reservation);

              return (
                <Card key={reservation.id} className="border-gold/20">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-serif text-xl mb-2">
                        {reservation.guest_name}
                      </CardTitle>
                      <Badge className={getStatusColor(reservation.status)}>
                        {getStatusText(reservation.status)}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      {whatsappLink && (
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                          className="gap-2"
                        >
                          <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="w-4 h-4" />
                            Enviar mensagem
                          </a>
                        </Button>
                      )}
                      {reservation.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => handleUpdateStatus(reservation.id, 'confirmed')}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Confirmar
                          </Button>
                          <Button
                            onClick={() => handleUpdateStatus(reservation.id, 'cancelled')}
                            size="sm"
                            variant="destructive"
                          >
                            Cancelar
                          </Button>
                        </>
                      )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="outline" className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir esta reserva? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(reservation.id)}
                              className="bg-destructive"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gold" />
                        <span className="font-medium">Data:</span>
                        {new Date(reservation.reservation_date).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-gold" />
                        <span className="font-medium">Horário:</span>
                        {reservation.reservation_time}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-4 h-4 text-gold" />
                        <span className="font-medium">Pessoas:</span>
                        {reservation.number_of_guests}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-gold" />
                        <span className="font-medium">E-mail:</span>
                        {reservation.guest_email}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-gold" />
                        <span className="font-medium">Telefone:</span>
                        {reservation.guest_phone}
                      </div>
                    </div>
                  </div>
                  {reservation.special_requests && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm font-medium mb-1">Pedidos Especiais:</p>
                      <p className="text-sm text-muted-foreground">{reservation.special_requests}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              );
            })
          )}
        </div>

        <section className="mt-16">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Cardápio</h2>
              <p className="text-muted-foreground">
                Cadastre, edite e organize os pratos exibidos na página de menu.
              </p>
            </div>
          </div>

          <Card className="border-gold/20 mb-10">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-semibold">
                <PlusCircle className="w-5 h-5 text-gold" />
                Adicionar novo prato
              </CardTitle>
              <CardDescription>Inclua novos itens e faça upload da imagem pela área administrativa.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateMenuItem} className="grid gap-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="menu-name">Nome do prato</Label>
                    <Input
                      id="menu-name"
                      value={menuForm.name}
                      onChange={(event) =>
                        setMenuForm((prev) => ({ ...prev, name: event.target.value }))
                      }
                      placeholder="Ex: Risotto de Frutos do Mar"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="menu-category">Categoria</Label>
                    <Input
                      id="menu-category"
                      value={menuForm.category}
                      onChange={(event) =>
                        setMenuForm((prev) => ({ ...prev, category: event.target.value }))
                      }
                      placeholder="Ex: Pratos Principais"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="menu-price">Preço (R$)</Label>
                    <Input
                      id="menu-price"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      value={menuForm.price}
                      onChange={(event) =>
                        setMenuForm((prev) => ({ ...prev, price: event.target.value }))
                      }
                      placeholder="Ex: 145.00"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="menu-order">Ordem (opcional)</Label>
                    <Input
                      id="menu-order"
                      type="number"
                      min="0"
                      value={menuForm.sort_order}
                      onChange={(event) =>
                        setMenuForm((prev) => ({ ...prev, sort_order: event.target.value }))
                      }
                      placeholder="Ex: 1"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="menu-description">Descrição</Label>
                    <Textarea
                      id="menu-description"
                      value={menuForm.description}
                      onChange={(event) =>
                        setMenuForm((prev) => ({ ...prev, description: event.target.value }))
                      }
                      placeholder="Descreva os principais ingredientes e diferenciais do prato."
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="menu-image">Imagem (opcional)</Label>
                    <Input
                      id="menu-image"
                      type="file"
                      accept="image/*"
                      onChange={(event) => setMenuImageFile(event.target.files?.[0] ?? null)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Utilize imagens em alta resolução (mínimo recomendado 800x800). O envio substitui qualquer imagem existente.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row md:justify-end md:items-center gap-3">
                  <Button
                    type="submit"
                    disabled={menuSaving}
                    className="bg-gold hover:bg-gold-dark text-background font-semibold w-full md:w-auto"
                  >
                    {menuSaving ? "Salvando..." : "Adicionar prato"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {menuLoading && (
            <Card className="border-muted">
              <CardContent className="py-12 text-center text-muted-foreground">
                Carregando itens do cardápio...
              </CardContent>
            </Card>
          )}

          {menuError && !menuLoading && (
            <Card className="border-destructive/40 bg-destructive/10">
              <CardContent className="py-6 text-center text-destructive">
                {menuError}
              </CardContent>
            </Card>
          )}

          {!menuLoading && !menuError && menuSections.length === 0 && (
            <Card className="border-muted">
              <CardContent className="py-10 text-center text-muted-foreground">
                Nenhum prato cadastrado ainda.
              </CardContent>
            </Card>
          )}

          {!menuLoading && !menuError && menuSections.length > 0 && (
            <div className="space-y-10">
              {menuSections.map(([category, items]) => (
                <div key={category} className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <h3 className="font-serif text-2xl">{category}</h3>
                    <span className="text-sm text-muted-foreground">
                      {items.length} item{items.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="grid gap-4">
                    {items.map((item) => (
                      <Card key={item.id} className="border-border">
                        <CardContent className="p-6 space-y-4">
                          <div className="flex flex-col md:flex-row gap-6">
                            <div className="md:w-40 md:h-40 h-48 rounded-lg overflow-hidden bg-muted/20 flex items-center justify-center">
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1 text-muted-foreground text-xs">
                                  <ImagePlus className="w-6 h-6" />
                                  <span>Sem imagem</span>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 space-y-3">
                              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                                <div>
                                  <h4 className="font-serif text-xl font-semibold">{item.name}</h4>
                                  {item.description && (
                                    <p className="text-sm text-muted-foreground">{item.description}</p>
                                  )}
                                  {item.sort_order !== null && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      Ordem: {item.sort_order}
                                    </p>
                                  )}
                                </div>
                                <Badge className="bg-gold/15 text-gold px-3 py-1 text-sm font-semibold">
                                  {formatCurrency(item.price)}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  variant={editingItemId === item.id ? "secondary" : "outline"}
                                  onClick={() =>
                                    editingItemId === item.id ? handleCancelEdit() : handleStartEdit(item)
                                  }
                                  className="gap-2"
                                >
                                  <Edit3 className="w-4 h-4" />
                                  {editingItemId === item.id ? "Cancelar edição" : "Editar"}
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button size="sm" variant="outline" className="text-destructive gap-2">
                                      <Trash2 className="w-4 h-4" />
                                      Excluir
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Remover prato</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza que deseja remover “{item.name}”? Esta ação não pode ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDeleteMenuItem(item)}
                                        className="bg-destructive"
                                      >
                                        Excluir
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                              {editingItemId === item.id && (
                                <div className="border-t border-border pt-4 mt-4">
                                  <form
                                    onSubmit={(event) => handleUpdateMenuItem(event, item.id)}
                                    className="grid gap-4"
                                  >
                                    <div className="grid gap-4 md:grid-cols-2">
                                      <div className="space-y-2">
                                        <Label htmlFor={`edit-name-${item.id}`}>Nome do prato</Label>
                                        <Input
                                          id={`edit-name-${item.id}`}
                                          value={editForm.name}
                                          onChange={(event) =>
                                            setEditForm((prev) => ({ ...prev, name: event.target.value }))
                                          }
                                          required
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor={`edit-category-${item.id}`}>Categoria</Label>
                                        <Input
                                          id={`edit-category-${item.id}`}
                                          value={editForm.category}
                                          onChange={(event) =>
                                            setEditForm((prev) => ({ ...prev, category: event.target.value }))
                                          }
                                          required
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor={`edit-price-${item.id}`}>Preço (R$)</Label>
                                        <Input
                                          id={`edit-price-${item.id}`}
                                          type="number"
                                          inputMode="decimal"
                                          step="0.01"
                                          min="0"
                                          value={editForm.price}
                                          onChange={(event) =>
                                            setEditForm((prev) => ({ ...prev, price: event.target.value }))
                                          }
                                          required
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor={`edit-order-${item.id}`}>Ordem (opcional)</Label>
                                        <Input
                                          id={`edit-order-${item.id}`}
                                          type="number"
                                          min="0"
                                          value={editForm.sort_order}
                                          onChange={(event) =>
                                            setEditForm((prev) => ({ ...prev, sort_order: event.target.value }))
                                          }
                                        />
                                      </div>
                                      <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor={`edit-description-${item.id}`}>Descrição</Label>
                                        <Textarea
                                          id={`edit-description-${item.id}`}
                                          value={editForm.description}
                                          onChange={(event) =>
                                            setEditForm((prev) => ({ ...prev, description: event.target.value }))
                                          }
                                          rows={4}
                                        />
                                      </div>
                                      <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor={`edit-image-${item.id}`}>Substituir imagem</Label>
                                        <Input
                                          id={`edit-image-${item.id}`}
                                          type="file"
                                          accept="image/*"
                                          onChange={(event) =>
                                            setEditImageFile(event.target.files?.[0] ?? null)
                                          }
                                        />
                                        <p className="text-xs text-muted-foreground">
                                          Envie uma nova imagem apenas se desejar substituir a atual.
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex flex-col md:flex-row md:justify-end gap-3">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={handleCancelEdit}
                                        disabled={editSaving}
                                      >
                                        Cancelar
                                      </Button>
                                      <Button
                                        type="submit"
                                        disabled={editSaving}
                                        className="bg-gold hover:bg-gold-dark text-background font-semibold md:w-auto"
                                      >
                                        {editSaving ? "Salvando..." : "Salvar alterações"}
                                      </Button>
                                    </div>
                                  </form>
                                </div>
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
          )}
        </section>
      </main>
    </div>
  );
};

export default Admin;