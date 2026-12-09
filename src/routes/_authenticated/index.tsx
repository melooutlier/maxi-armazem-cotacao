import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  ChevronRight,
  ClipboardList,
  Languages,
  LayoutDashboard,
  Package,
  Route as RouteIcon,
  ShoppingCart,
  UserRound,
  Users,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Company = Tables<"companies">;
type Zone = Tables<"zones">;
type Product = Tables<"products">;
type Brand = Tables<"brands">;
type Category = Tables<"product_categories">;
type Order = Tables<"orders">;
type OrderItem = Tables<"order_items">;
type DailyRoute = Tables<"daily_routes">;
type RouteVisit = Tables<"route_visits">;
type AppUser = {
  id: string;
  username: string;
  isAdmin: boolean;
  active: boolean;
  createdAt: string;
};
type Page =
  | "home"
  | "dashboard"
  | "orders"
  | "routes"
  | "zones"
  | "client"
  | "catalog"
  | "products"
  | "brands"
  | "categories"
  | "companies"
  | "users"
  | "history";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "NESPECTION | Gestão de operações" },
      {
        name: "description",
        content: "Gestão de encomendas, catálogo e rotas da equipa NESPECTION.",
      },
      { property: "og:title", content: "NESPECTION | Gestão de operações" },
      {
        property: "og:description",
        content: "Gestão de encomendas, catálogo e rotas da equipa NESPECTION.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Workspace,
});

function Workspace() {
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("Utilizador");
  const [isAdmin, setIsAdmin] = useState(false);
  const [page, setPage] = useState<Page>("home");
  const [showProductForm, setShowProductForm] = useState(false);
  const [showBrandForm, setShowBrandForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [language, setLanguage] = useState<"pt" | "en">(() =>
    typeof window !== "undefined" && window.localStorage.getItem("nespection-language") === "en"
      ? "en"
      : "pt",
  );
  const translations: Record<string, string> = {
    "Painel de controlo": "Dashboard",
    Clientes: "Clients",
    "Relatórios de Encomendas": "Order reports",
    "Criar produto": "Create product",
    "Criar cliente": "Create client",
    "Nome completo": "Full name",
    "Nome curto": "Short name",
    Endereço: "Address",
    Referência: "Reference",
    Produtos: "Products",
    Encomendas: "Orders",
    Rotas: "Routes",
    "Produtos e marcas": "Products & brands",
    Empresas: "Clients",
    Utilizadores: "Users",
    "Histórico e relatórios": "Order reports",
    Histórico: "History",
    "Gestão de Encomendas e Rotas": "Orders & Routes Management",
    Administrador: "Administrator",
    Utilizador: "User",
    Sair: "Sign out",
    "A carregar NESPECTION…": "Loading NESPECTION…",
    "Bem-vindo ao NESPECTION": "Welcome to NESPECTION",
    "Controle encomendas, rotas, produtos e empresas num único lugar.":
      "Manage orders, routes, products and companies in one place.",
    "Acesso rápido": "Quick access",
    "Abrir secção": "Open section",
    "Encomendas guardadas": "Saved orders",
    "Produtos activos": "Active products",
    "Empresas activas": "Active companies",
    Operação: "Operations",
    "Acompanhe encomendas, atribua rotas diárias e mantenha o catálogo actualizado.":
      "Track orders, assign daily routes and keep the catalogue up to date.",
    "Escolha os produtos e adicione-os ao carrinho para finalizar.":
      "Choose products and add them to the cart to check out.",
    "Pesquisar produto (nome, código ou referência)": "Search product (name, code or reference)",
    Todos: "All",
    "Exportar Excel": "Export Excel",
    "Confirmar conclusão": "Confirm completion",
    Cancelar: "Cancel",
    Confirmar: "Confirm",
    Guardar: "Save",
    Editar: "Edit",
    Remover: "Remove",
    Eliminar: "Delete",
    Adicionar: "Add",
    Cadastrar: "Create",
    Criar: "Create",
    "Guardar produto": "Save product",
    "Guardar alterações": "Save changes",
    "Criar utilizador": "Create user",
    "Nome de utilizador": "Username",
    "Palavra-passe inicial": "Initial password",
    "Acesso administrativo": "Administrator access",
    "Conta activa": "Active account",
    "Todas as empresas": "All companies",
    "Fotografia do produto (opcional)": "Product photo (optional)",
    "Carregue uma imagem; será optimizada automaticamente (máximo 20 MB).":
      "Upload an image; it will be optimized automatically (max. 20 MB).",
    "Categorias / tipos": "Categories / types",
    "Nome da categoria": "Category name",
    Marcas: "Brands",
    "Nome da marca": "Brand name",
    "Editar produto": "Edit product",
    "Cadastrar produto": "Register product",
    "Código / Artigo": "Code / Item",
    "Nome do produto": "Product name",
    "Descrição adicional": "Additional description",
    "Unidade (ex.: UN)": "Unit (e.g. UN)",
    "Seleccionar categoria / tipo": "Select category / type",
    "Seleccionar marca": "Select brand",
    "Imagem seleccionada:": "Selected image:",
    Catálogo: "Catalogue",
    Activo: "Active",
    Inactivo: "Inactive",
    Desactivar: "Deactivate",
    Activar: "Activate",
    "Nome da empresa": "Client name",
    "Nome do cliente": "Client name",
    Activa: "Active",
    Inactiva: "Inactive",
    Desactivado: "Disabled",
    "Palavra-passe": "Password",
    "Consulte todas as encomendas do sistema.": "View all system orders.",
    "Consulte as suas encomendas anteriores.": "View your previous orders.",
    "Ainda não existem encomendas neste histórico.": "There are no orders in this history yet.",
    "Confirmar acção": "Confirm action",
    "A operação": "Operations",
    Paragem: "Stop",
    Planeada: "Planned",
    "Em curso": "In progress",
    Concluída: "Completed",
    "Não realizada": "Not visited",
    "Não existe uma rota atribuída para esta data.": "No route is assigned for this date.",
    "Escolha o responsável e pelo menos uma empresa.":
      "Choose an assignee and at least one company.",
    "Seleccione a empresa da encomenda.": "Select the order's company.",
    "Adicione pelo menos um produto.": "Add at least one product.",
    "Produto adicionado ao carrinho.": "Product added to cart.",
    "Encomenda guardada com sucesso.": "Order saved successfully.",
    "Não foi possível carregar os dados.": "Could not load data.",
    "Rota diária atribuída.": "Daily route assigned.",
    "Estado da visita actualizado.": "Visit status updated.",
    "Empresa cadastrada.": "Company registered.",
    "Empresa eliminada.": "Company deleted.",
    "Marca removida.": "Brand removed.",
    "Categoria removida.": "Category removed.",
    "Produto actualizado.": "Product updated.",
    "Produto adicionado ao catálogo.": "Product added to catalogue.",
    "Conta actualizada.": "Account updated.",
    "Conta criada.": "Account created.",
    produtos: "products",
    "Ordenar por:": "Sort by:",
    Nome: "Name",
    Código: "Code",
    "O seu carrinho": "Your cart",
    "O carrinho está vazio. Adicione produtos ao catálogo para continuar.":
      "Your cart is empty. Add products to the catalogue to continue.",
    Empresa: "Company",
    "Seleccionar empresa": "Select company",
    "Continuar a escolher produtos": "Continue choosing products",
    "Rotas por dia": "Daily routes",
    "As empresas são atribuídas pelo administrador. O utilizador acompanha e actualiza as visitas.":
      "Companies are assigned by the administrator. The user tracks and updates visits.",
    "Data da rota": "Route date",
    "Atribuir rota diária": "Assign daily route",
    "Seleccionar responsável": "Select assignee",
    "Seleccione as empresas pela ordem em que devem ser visitadas.":
      "Select companies in the order they should be visited.",
    "Guardar rota": "Save route",
    "✓ Concluída": "✓ Completed",
    "Cancelar edição": "Cancel editing",
    "A fotografia actual será mantida se não escolher outra.":
      "The current photo will be kept unless you choose another.",
    "Sem marca": "No brand",
    "Fotografia do produto": "Product photo",
    "Categoria / tipo": "Category / type",
    "Vista em grelha": "Grid view",
    "Vista em lista": "List view",
    Grelha: "Grid",
    Lista: "List",
    "Fechar carrinho": "Close cart",
    "Não existem produtos activos para esta pesquisa ou categoria.":
      "No active products match this search or category.",
    Estado: "Status",
    Encomenda: "Order",
    Data: "Date",
    Quantidade: "Quantity",
    "Código do produto": "Product code",
    "Nome da empresa actualizado.": "Company name updated.",
    "Seleccione um ficheiro de imagem válido.": "Please select a valid image file.",
    "A imagem não pode ultrapassar 5 MB.": "The image must not exceed 5 MB.",
    "Produto removido do catálogo.": "Product removed from catalogue.",
    "Estado da encomenda actualizado.": "Order status updated.",
    "Não foi possível finalizar a encomenda.": "Could not complete the order.",
    "Não foi possível criar a rota.": "Could not create the route.",
    "Não foi possível guardar a conta.": "Could not save the account.",
    "Não foi possível carregar a imagem: ": "Could not upload image: ",
    "Tem a certeza de que pretende eliminar a empresa ": "Are you sure you want to delete company ",
    "Remover a marca ": "Remove brand ",
    "Remover a categoria ": "Remove category ",
    "Tem a certeza de que pretende remover ": "Are you sure you want to remove ",
  };
  const t = (value: string) => (language === "en" ? (translations[value] ?? value) : value);
  useEffect(() => {
    window.localStorage.setItem("nespection-language", language);
    document.documentElement.lang = language;
  }, [language]);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [routes, setRoutes] = useState<DailyRoute[]>([]);
  const [routeVisits, setRouteVisits] = useState<RouteVisit[]>([]);
  const [selectedVisit, setSelectedVisit] = useState<RouteVisit | null>(null);
  const [visitNote, setVisitNote] = useState("");
  const [activeVisitId, setActiveVisitId] = useState<string | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [catalogView, setCatalogView] = useState<"grid" | "list">("grid");
  const [productSort, setProductSort] = useState("name");
  const [companyId, setCompanyId] = useState("");
  const [busy, setBusy] = useState(false);
  const [routeDate, setRouteDate] = useState(new Date().toISOString().slice(0, 10));
  const [assignedUser, setAssignedUser] = useState("");
  const [routeCompanyIds, setRouteCompanyIds] = useState<string[]>([]);
  const [newCompany, setNewCompany] = useState("");
  const [newCompanyShortName, setNewCompanyShortName] = useState("");
  const [newCompanyAddress, setNewCompanyAddress] = useState("");
  const [newCompanyReference, setNewCompanyReference] = useState("");
  const [newCompanyZone, setNewCompanyZone] = useState("");
  const [newZoneArea, setNewZoneArea] = useState("");
  const [newZoneName, setNewZoneName] = useState("");
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editedCompanyName, setEditedCompanyName] = useState("");
  const [editedCompanyShortName, setEditedCompanyShortName] = useState("");
  const [editedCompanyAddress, setEditedCompanyAddress] = useState("");
  const [editedCompanyReference, setEditedCompanyReference] = useState("");
  const [editedCompanyZone, setEditedCompanyZone] = useState("");
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [companyPage, setCompanyPage] = useState(1);
  const [newBrand, setNewBrand] = useState("");
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [productForm, setProductForm] = useState({
    code: "",
    name: "",
    description: "",
    unit: "UN",
    brand_id: "",
    category_id: "",
    price: "0",
    image_url: "",
  });
  const [productImageFile, setProductImageFile] = useState<File | null>(null);
  const [productImagePreview, setProductImagePreview] = useState("");
  useEffect(() => {
    if (!productImageFile) {
      setProductImagePreview("");
      return;
    }
    const previewUrl = URL.createObjectURL(productImageFile);
    setProductImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [productImageFile]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const productFormRef = useRef<HTMLFormElement | null>(null);
  const [catalogNameFilter, setCatalogNameFilter] = useState("");
  const [catalogCodeFilter, setCatalogCodeFilter] = useState("");
  const [catalogBrandFilter, setCatalogBrandFilter] = useState("all");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newUserAdmin, setNewUserAdmin] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [historyFilter, setHistoryFilter] = useState("all");
  const [confirmation, setConfirmation] = useState<{
    message: string;
    action: () => Promise<void> | void;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        window.location.assign("/welcome");
        return;
      }
      setUserId(auth.user.id);
      const [
        profileRes,
        rolesRes,
        companiesRes,
        zonesRes,
        productsRes,
        brandsRes,
        categoriesRes,
        ordersRes,
        itemsRes,
        routesRes,
        routeVisitsRes,
      ] = await Promise.all([
        supabase.from("user_profiles").select("username").eq("user_id", auth.user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", auth.user.id),
        supabase.from("companies").select("*").order("name"),
        supabase.from("zones").select("*").order("area").order("name"),
        supabase.from("products").select("*").order("sort_order").order("name"),
        supabase.from("brands").select("*").order("name"),
        supabase.from("product_categories").select("*").order("name"),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("order_items").select("*").order("created_at"),
        supabase.from("daily_routes").select("*").order("route_date", { ascending: false }),
        supabase.from("route_visits").select("*").order("position"),
      ]);
      const firstError = [
        profileRes.error,
        rolesRes.error,
        companiesRes.error,
        productsRes.error,
        brandsRes.error,
        categoriesRes.error,
        ordersRes.error,
        itemsRes.error,
        routesRes.error,
        routeVisitsRes.error,
      ].find(Boolean);
      if (firstError) throw firstError;
      const admin = (rolesRes.data ?? []).some((r) => r.role === "admin");
      setIsAdmin(admin);
      if (!initialized.current) {
        setPage(admin ? "dashboard" : "routes");
        initialized.current = true;
      }
      setUsername(
        profileRes.data?.username ?? String(auth.user.user_metadata?.["username"] ?? "Utilizador"),
      );
      setCompanies(companiesRes.data ?? []);
      setZones(zonesRes.data ?? []);
      setProducts(productsRes.data ?? []);
      setBrands(brandsRes.data ?? []);
      setCategories(categoriesRes.data ?? []);
      setOrders(ordersRes.data ?? []);
      setOrderItems(itemsRes.data ?? []);
      setRoutes(routesRes.data ?? []);
      setRouteVisits(routeVisitsRes.data ?? []);
      if (admin) {
        const { data: userData, error: userError } = await supabase.functions.invoke<{
          users: AppUser[];
        }>("manage-users", { body: { action: "list" } });
        if (userError) throw userError;
        setUsers(userData?.users ?? []);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível carregar os dados.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeCompanies = companies.filter((company) => company.active);
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const term = search.trim().toLocaleLowerCase("pt-MZ");
        return (
          product.active &&
          (!term ||
            `${product.code} ${product.name} ${product.description ?? ""}`
              .toLocaleLowerCase("pt-MZ")
              .includes(term)) &&
          (brandFilter === "all" || product.brand_id === brandFilter) &&
          (categoryFilter === "all" || product.category_id === categoryFilter)
        );
      }),
    [products, search, brandFilter, categoryFilter],
  );

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      return existing
        ? current.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...current, { product, quantity: 1 }];
    });
    toast.success(t("Produto adicionado ao carrinho."));
  }

  async function finalizeOrder() {
    if (!companyId) {
      toast.error(t("Seleccione a empresa da encomenda."));
      return;
    }
    if (!cart.length) {
      toast.error(t("Adicione pelo menos um produto."));
      return;
    }
    setBusy(true);
    let draftOrderId: string | null = null;
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          company_id: companyId,
          created_by: userId,
          status: "draft",
          route_visit_id: activeVisitId,
        })
        .select()
        .single();
      if (error) throw error;
      draftOrderId = order.id;
      const rows = cart.map(({ product, quantity }) => ({
        order_id: order.id,
        product_id: product.id,
        product_code: product.code,
        product_name: product.name,
        unit: product.unit,
        quantity,
      }));
      const { error: itemsError } = await supabase.from("order_items").insert(rows);
      if (itemsError) throw itemsError;
      const { error: submitError } = await supabase
        .from("orders")
        .update({ status: "submitted" })
        .eq("id", order.id);
      if (submitError) throw submitError;
      draftOrderId = null;
      setCart([]);
      setCompanyId("");
      setActiveVisitId(null);
      setCartOpen(false);
      setPage("history");
      toast.success(t("Encomenda guardada com sucesso."));
      await loadData();
    } catch (error) {
      if (draftOrderId) await supabase.from("orders").delete().eq("id", draftOrderId);
      toast.error(
        error instanceof Error ? error.message : "Não foi possível finalizar a encomenda.",
      );
      await loadData();
    } finally {
      setBusy(false);
    }
  }

  async function exportOrder(order: Order) {
    const company = companies.find((entry) => entry.id === order.company_id);
    const items = orderItems.filter((item) => item.order_id === order.id);
    // O ERP recebe 16 colunas: Artigo na 1.ª e Qtd. na 11.ª.
    // Mantemos as restantes posições vazias para permitir colagem directa.
    const headers = Array<string>(16).fill("");
    headers[0] = "Artigo";
    headers[10] = "Qtd.";
    const rows = [
      headers,
      ...items.map((item) => {
        const row: (string | number)[] = Array(16).fill("");
        row[0] = item.product_code;
        row[10] = Number(item.quantity.toFixed(2));
        return row;
      }),
    ];
    const blob = buildXlsx(rows);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      `Encomenda-${company?.name ?? "Maxi"}-${order.created_at.slice(0, 10)}.xlsx`.replace(
        /[^a-zA-Z0-9._-]/g,
        "_",
      );
    link.click();
    URL.revokeObjectURL(url);
  }

  async function createRoute() {
    if (!assignedUser || !routeCompanyIds.length) {
      toast.error(t("Escolha o responsável e pelo menos uma empresa."));
      return;
    }
    setBusy(true);
    try {
      const { data: route, error } = await supabase
        .from("daily_routes")
        .insert({ route_date: routeDate, assigned_user_id: assignedUser, created_by: userId })
        .select()
        .single();
      if (error) throw error;
      const { error: visitsError } = await supabase
        .from("route_visits")
        .insert(
          routeCompanyIds.map((id, index) => ({
            route_id: route.id,
            company_id: id,
            position: index,
          })),
        );
      if (visitsError) throw visitsError;
      setRouteCompanyIds([]);
      toast.success(t("Rota diária atribuída."));
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível criar a rota.");
    } finally {
      setBusy(false);
    }
  }

  async function saveVisitNotes() {
    if (!selectedVisit) return;
    const { error } = await supabase
      .from("route_visits")
      .update({ notes: visitNote, updated_at: new Date().toISOString() })
      .eq("id", selectedVisit.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Anotações guardadas.");
      await loadData();
    }
  }

  async function updateRouteVisit(visit: RouteVisit, status: RouteVisit["status"]) {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("route_visits")
      .update({
        status,
        started_at: status === "in_progress" ? (visit.started_at ?? now) : visit.started_at,
        completed_at: status === "completed" ? now : status === "not_visited" ? now : null,
        updated_at: now,
      })
      .eq("id", visit.id);
    if (error) toast.error(error.message);
    else {
      setSelectedVisit((current) =>
        current?.id === visit.id
          ? {
              ...current,
              status,
              completed_at: status === "completed" || status === "not_visited" ? now : null,
              started_at:
                status === "in_progress" ? (current.started_at ?? now) : current.started_at,
            }
          : current,
      );
      toast.success(t("Estado da visita actualizado."));
      await loadData();
    }
  }

  async function createZone() {
    if (!newZoneArea.trim() || !newZoneName.trim()) {
      toast.error("Indique a zona principal e o nome da subzona.");
      return;
    }
    const query = editingZone
      ? supabase
          .from("zones")
          .update({ area: newZoneArea.trim(), name: newZoneName.trim() })
          .eq("id", editingZone.id)
      : supabase.from("zones").insert({ area: newZoneArea.trim(), name: newZoneName.trim() });
    const { error } = await query;
    if (error) toast.error(error.message);
    else {
      setNewZoneArea("");
      setNewZoneName("");
      setEditingZone(null);
      await loadData();
      toast.success(editingZone ? "Zona actualizada." : "Zona criada.");
    }
  }

  async function toggleZone(zone: Zone) {
    const { error } = await supabase
      .from("zones")
      .update({ active: !zone.active })
      .eq("id", zone.id);
    if (error) toast.error(error.message);
    else {
      toast.success(zone.active ? "Zona desactivada." : "Zona activada.");
      await loadData();
    }
  }

  async function addCompany() {
    if (!newCompany.trim()) return;
    const { error } = await supabase
      .from("companies")
      .insert({
        name: newCompany.trim(),
        short_name: newCompanyShortName.trim() || null,
        address: newCompanyAddress.trim() || null,
        reference: newCompanyReference.trim() || null,
        zone_id: newCompanyZone || null,
      });
    if (error) toast.error(error.message);
    else {
      setNewCompany("");
      setNewCompanyShortName("");
      setNewCompanyAddress("");
      setNewCompanyReference("");
      setNewCompanyZone("");
      await loadData();
      toast.success("Cliente criado.");
    }
  }

  async function toggleCompany(company: Company) {
    const { error } = await supabase
      .from("companies")
      .update({ active: !company.active })
      .eq("id", company.id);
    if (error) toast.error(error.message);
    else await loadData();
  }

  async function saveCompanyEdit() {
    if (!editingCompany || !editedCompanyName.trim()) return;
    const { error } = await supabase
      .from("companies")
      .update({
        name: editedCompanyName.trim(),
        short_name: editedCompanyShortName.trim() || null,
        address: editedCompanyAddress.trim() || null,
        reference: editedCompanyReference.trim() || null,
        zone_id: editedCompanyZone || null,
      })
      .eq("id", editingCompany.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Cliente actualizado.");
      setEditingCompany(null);
      setEditedCompanyName("");
      await loadData();
    }
  }

  async function deleteCompany(company: Company) {
    setConfirmation({
      message:
        'Tem a certeza de que pretende eliminar a empresa "' +
        company.name +
        '"? Esta acção não pode ser desfeita.',
      action: async () => {
        const { error } = await supabase.from("companies").delete().eq("id", company.id);
        if (error)
          toast.error(
            error.message.includes("companies") || error.code === "23503"
              ? "Não é possível eliminar esta empresa porque já está associada a encomendas ou rotas. Pode desactivá-la."
              : error.message,
          );
        else {
          toast.success(t("Empresa eliminada."));
          await loadData();
        }
      },
    });
  }

  async function addBrand() {
    if (!newBrand.trim()) return;
    const query = editingBrand
      ? supabase.from("brands").update({ name: newBrand.trim() }).eq("id", editingBrand.id)
      : supabase.from("brands").insert({ name: newBrand.trim() });
    const { error } = await query;
    if (error) toast.error(error.message);
    else {
      setNewBrand("");
      setEditingBrand(null);
      await loadData();
      toast.success(editingBrand ? "Marca actualizada." : "Marca criada.");
    }
  }

  async function addCategory() {
    if (!newCategory.trim()) return;
    const query = editingCategory
      ? supabase
          .from("product_categories")
          .update({ name: newCategory.trim() })
          .eq("id", editingCategory.id)
      : supabase.from("product_categories").insert({ name: newCategory.trim() });
    const { error } = await query;
    if (error) toast.error(error.message);
    else {
      setNewCategory("");
      setEditingCategory(null);
      await loadData();
      toast.success(editingCategory ? "Categoria actualizada." : "Categoria criada.");
    }
  }

  async function toggleBrand(brand: Brand) {
    const { error } = await supabase
      .from("brands")
      .update({ active: !brand.active })
      .eq("id", brand.id);
    if (error) toast.error(error.message);
    else {
      toast.success(brand.active ? "Marca desactivada." : "Marca activada.");
      await loadData();
    }
  }

  async function toggleCategory(category: Category) {
    const { error } = await supabase
      .from("product_categories")
      .update({ active: !category.active })
      .eq("id", category.id);
    if (error) toast.error(error.message);
    else {
      toast.success(category.active ? "Categoria desactivada." : "Categoria activada.");
      await loadData();
    }
  }

  async function deleteBrand(brand: Brand) {
    setConfirmation({
      message: `Remover a marca "${brand.name}"? Os produtos associados deixarão de ter marca, mas serão preservados.`,
      action: async () => {
        const { error } = await supabase.from("brands").delete().eq("id", brand.id);
        if (error) toast.error(error.message);
        else {
          if (brandFilter === brand.id) setBrandFilter("all");
          if (productForm.brand_id === brand.id)
            setProductForm((current) => ({ ...current, brand_id: "" }));
          toast.success(t("Marca removida."));
          await loadData();
        }
      },
    });
  }

  async function deleteCategory(category: Category) {
    setConfirmation({
      message: `Remover a categoria "${category.name}"? Os produtos associados serão preservados sem categoria.`,
      action: async () => {
        const { error } = await supabase.from("product_categories").delete().eq("id", category.id);
        if (error) toast.error(error.message);
        else {
          if (categoryFilter === category.id) setCategoryFilter("all");
          if (productForm.category_id === category.id)
            setProductForm((current) => ({ ...current, category_id: "" }));
          toast.success(t("Categoria removida."));
          await loadData();
        }
      },
    });
  }

  async function addProduct(event: FormEvent) {
    event.preventDefault();
    let imageUrl = productForm.image_url || null;
    if (productImageFile) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowedTypes.includes(productImageFile.type)) {
        toast.error(t("Seleccione um ficheiro de imagem válido."));
        return;
      }
      if (productImageFile.size > 20 * 1024 * 1024) {
        toast.error("A imagem original não pode ultrapassar 20 MB.");
        return;
      }

      let imageToUpload = productImageFile;
      if (productImageFile.type !== "image/gif") {
        try {
          const bitmap = await createImageBitmap(productImageFile);
          const maxDimension = 1800;
          const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Não foi possível optimizar a imagem.");
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          bitmap.close();
          const optimizedBlob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", 0.92),
          );
          if (!optimizedBlob || optimizedBlob.type !== "image/webp")
            throw new Error("Não foi possível converter a imagem.");
          imageToUpload = new File(
            [optimizedBlob],
            productImageFile.name.replace(/\.[^.]+$/, "") + ".webp",
            { type: "image/webp", lastModified: Date.now() },
          );
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Não foi possível optimizar a imagem.",
          );
          return;
        }
      }

      if (imageToUpload.size > 5 * 1024 * 1024) {
        toast.error("A imagem optimizada ainda ultrapassa 5 MB. Escolha uma imagem mais pequena.");
        return;
      }
      const extension = imageToUpload.type === "image/webp" ? "webp" : "gif";
      const imagePath = "products/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(imagePath, imageToUpload, {
          cacheControl: "3600",
          upsert: false,
          contentType: imageToUpload.type,
        });
      if (uploadError) {
        toast.error("Não foi possível carregar a imagem: " + uploadError.message);
        return;
      }
      imageUrl = supabase.storage.from("product-images").getPublicUrl(imagePath).data.publicUrl;
    }
    const payload = {
      ...productForm,
      price: Number(productForm.price || 0),
      brand_id: productForm.brand_id || null,
      category_id: productForm.category_id || null,
      image_url: imageUrl,
      description: productForm.description || null,
    };
    const { error } = editingProduct
      ? await supabase
          .from("products")
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq("id", editingProduct.id)
      : await supabase.from("products").insert(payload);
    if (error) toast.error(error.message);
    else {
      setProductForm({
        code: "",
        name: "",
        description: "",
        unit: "UN",
        brand_id: "",
        category_id: "",
        price: "0",
        image_url: "",
      });
      setEditingProduct(null);
      setShowProductForm(false);
      setProductImageFile(null);
      await loadData();
      toast.success(editingProduct ? "Produto actualizado." : "Produto adicionado ao catálogo.");
    }
  }

  async function toggleProduct(product: Product) {
    const { error } = await supabase
      .from("products")
      .update({ active: !product.active })
      .eq("id", product.id);
    if (error) toast.error(error.message);
    else await loadData();
  }

  function startProductEdit(product: Product) {
    setEditingProduct(product);
    setShowProductForm(true);
    setProductImageFile(null);
    setProductForm({
      code: product.code,
      name: product.name,
      description: product.description ?? "",
      unit: product.unit,
      brand_id: product.brand_id ?? "",
      category_id: product.category_id ?? "",
      price: String(product.price ?? 0),
      image_url: product.image_url ?? "",
    });
    window.requestAnimationFrame(() =>
      productFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }

  async function removeProductImage() {
    if (!editingProduct || !productForm.image_url) return;
    setConfirmation({
      message: "Tem a certeza de que pretende eliminar a imagem deste produto?",
      action: async () => {
        const imageUrl = productForm.image_url;
        try {
          const marker = "/storage/v1/object/public/product-images/";
          const pathname = new URL(imageUrl).pathname;
          const markerIndex = pathname.indexOf(marker);
          if (markerIndex >= 0) {
            const storagePath = decodeURIComponent(pathname.slice(markerIndex + marker.length));
            const { error: storageError } = await supabase.storage
              .from("product-images")
              .remove([storagePath]);
            if (storageError) throw storageError;
          }
          const { error } = await supabase
            .from("products")
            .update({ image_url: null, updated_at: new Date().toISOString() })
            .eq("id", editingProduct.id);
          if (error) throw error;
          setProductForm((current) => ({ ...current, image_url: "" }));
          setEditingProduct((current) => (current ? { ...current, image_url: null } : null));
          setProductImageFile(null);
          await loadData();
          toast.success("Imagem eliminada com sucesso.");
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Não foi possível eliminar a imagem.",
          );
        }
      },
    });
  }

  function cancelProductEdit() {
    setEditingProduct(null);
    setShowProductForm(false);
    setProductImageFile(null);
    setProductForm({
      code: "",
      name: "",
      description: "",
      unit: "UN",
      brand_id: "",
      category_id: "",
      price: "0",
      image_url: "",
    });
  }

  async function deleteProduct(product: Product) {
    setConfirmation({
      message:
        'Tem a certeza de que pretende remover "' +
        product.name +
        '" do catálogo? Os registos das encomendas antigas serão preservados.',
      action: async () => {
        const { error } = await supabase.from("products").delete().eq("id", product.id);
        if (error) toast.error(error.message);
        else {
          if (editingProduct?.id === product.id) cancelProductEdit();
          toast.success(t("Produto removido do catálogo."));
          await loadData();
        }
      },
    });
  }

  async function updateOrderStatus(order: Order, status: Order["status"]) {
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", order.id);
    if (error) toast.error(error.message);
    else {
      toast.success(t("Estado da encomenda actualizado."));
      await loadData();
    }
  }

  async function saveUser(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = editingUser
        ? {
            action: "update",
            userId: editingUser.id,
            username: editingUser.username,
            isAdmin: editingUser.isAdmin,
            active: editingUser.active,
          }
        : { action: "create", username: newUsername, password: newPassword, isAdmin: newUserAdmin };
      const { error } = await supabase.functions.invoke("manage-users", { body: payload });
      if (error) throw error;
      setEditingUser(null);
      setNewUsername("");
      setNewPassword("");
      setNewUserAdmin(false);
      await loadData();
      toast.success(editingUser ? "Conta actualizada." : "Conta criada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível guardar a conta.");
    } finally {
      setBusy(false);
    }
  }

  const visibleOrders = orders.filter((order) => isAdmin || order.created_by === userId);
  const reportOrders = visibleOrders.filter(
    (order) => historyFilter === "all" || order.company_id === historyFilter,
  );
  const nav: { id: Page; label: string; icon: typeof Package }[] = isAdmin
    ? [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "catalog", label: "Catálogo", icon: Package },
        { id: "companies", label: "Clientes", icon: Users },
        { id: "zones", label: "Zonas", icon: Building2 },
        { id: "routes", label: "Rotas", icon: RouteIcon },
        { id: "orders", label: "Encomendas", icon: ClipboardList },
        { id: "history", label: "Relatórios de Encomendas", icon: BarChart3 },
        { id: "users", label: "Utilizadores", icon: UserRound },
      ]
    : [
        { id: "routes", label: "Rotas", icon: RouteIcon },
        { id: "orders", label: "Encomendas", icon: ClipboardList },
        { id: "history", label: "Relatórios de Encomendas", icon: BarChart3 },
      ];

  if (loading)
    return (
      <main className="grid min-h-screen place-items-center bg-[#eaf8f2] text-[#003d2b]">
        {t("A carregar NESPECTION…")}
      </main>
    );

  return (
    <main className="min-h-screen bg-[#eaf8f2] text-[#003d2b]">
      <div className="min-h-screen">
        <div className="flex min-h-screen">
          <aside className="sticky top-0 z-40 flex h-screen w-64 shrink-0 flex-col bg-[#062b3f] text-white shadow-xl">
            <div className="flex h-16 items-center border-b border-white/10 px-4">
              <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500 text-lg font-black text-white">
                ✓
              </div>
              <span className="ml-2 truncate text-base font-extrabold tracking-tight">
                NESPECTION
              </span>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {nav.map((item) => {
                const Icon = item.icon;
                if (item.id === "catalog")
                  return (
                    <div key="catalog">
                      <div
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${["products", "brands", "categories"].includes(page) ? "bg-emerald-700/70 text-white" : "text-slate-200"}`}
                      >
                        <Icon className="size-5 shrink-0" />
                        <span className="min-w-0 flex-1 text-left">Catálogo</span>
                        <ChevronRight className="size-4 rotate-90" />
                      </div>
                      <div className="ml-4 mt-1 space-y-1 border-l border-white/15 pl-3">
                        {[
                          { id: "products" as Page, label: "Produtos", icon: Package },
                          { id: "brands" as Page, label: "Marcas", icon: Building2 },
                          { id: "categories" as Page, label: "Categorias", icon: ClipboardList },
                        ].map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <button
                              key={child.id}
                              onClick={() => setPage(child.id)}
                              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${page === child.id ? "bg-emerald-600 text-white" : "text-slate-300 hover:bg-white/10"}`}
                            >
                              <ChildIcon className="size-4 shrink-0" />
                              <span>{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                return (
                  <button
                    key={item.id}
                    onClick={() => setPage(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${page === item.id ? "bg-emerald-600 text-white shadow-sm" : "text-slate-200 hover:bg-white/10"}`}
                  >
                    <Icon className="size-5 shrink-0" />
                    <span className="min-w-0 truncate">{t(item.label)}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3">
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-2">
                <UserRound className="size-5 shrink-0" />
                <span className="truncate text-sm font-medium">{username}</span>
              </div>
            </div>
          </aside>
          <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6">
              <div className="flex items-center gap-3">
                <h1 className="text-sm font-bold text-slate-800 sm:text-base">
                  {page === "products"
                    ? "Produtos"
                    : page === "brands"
                      ? "Marcas"
                      : page === "categories"
                        ? "Categorias"
                        : t(nav.find((item) => item.id === page)?.label ?? "Dashboard")}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <label
                  className="inline-flex items-center gap-1 rounded-lg border bg-white px-2 py-2 text-slate-700"
                  title="Language"
                >
                  <Languages className="size-4" />
                  <select
                    aria-label="Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as "pt" | "en")}
                    className="bg-transparent text-sm font-semibold outline-none"
                  >
                    <option value="pt">PT</option>
                    <option value="en">EN</option>
                  </select>
                </label>
                <button
                  onClick={() =>
                    void supabase.auth.signOut().then(() => window.location.assign("/auth"))
                  }
                  className="rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t("Sair")}
                </button>
              </div>
            </header>
            <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
              <section className="min-w-0">
                {page === "home" && (
                  <div className="space-y-3 sm:space-y-6">
                    <div>
                      <h2 className="text-lg font-bold sm:text-2xl">
                        {t("Bem-vindo ao NESPECTION")}, {username} 👋
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        {t("Controle encomendas, rotas, produtos e empresas num único lugar.")}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                      {[
                        { label: t("Encomendas"), value: visibleOrders.length },
                        { label: t("Rotas"), value: routes.length },
                        { label: t("Produtos"), value: products.filter((p) => p.active).length },
                        { label: t("Empresas"), value: activeCompanies.length },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="flex aspect-[1.65/1] flex-col justify-center rounded-xl border bg-white px-3 py-2 shadow-sm sm:aspect-auto sm:rounded-2xl sm:p-5"
                        >
                          <p className="text-[11px] leading-tight text-slate-500 sm:text-sm">
                            {metric.label}
                          </p>
                          <p className="mt-1 text-xl font-bold tabular-nums sm:mt-2 sm:text-3xl">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-bold sm:mb-3 sm:text-base">
                        {t("Acesso rápido")}
                      </h3>
                      <div className="grid grid-cols-1 gap-2 sm:gap-3 lg:grid-cols-2">
                        {nav
                          .filter((item) => item.id !== "dashboard")
                          .map((item) => {
                            const Icon = ICONS[item.id] ?? Package;
                            return (
                              <button
                                key={item.id}
                                onClick={() =>
                                  setPage(item.id === "catalog" ? "products" : item.id)
                                }
                                className="flex min-h-16 items-center gap-4 rounded-2xl border bg-white px-4 py-4 text-left shadow-sm transition hover:border-emerald-500 sm:min-h-20 sm:gap-5 sm:px-5 sm:py-5 lg:min-h-14 lg:gap-3 lg:px-4 lg:py-3"
                              >
                                <Icon className="size-7 shrink-0 text-emerald-700 sm:size-9 lg:size-6" />
                                <span className="min-w-0 flex-1 text-base font-semibold leading-tight sm:text-lg lg:text-sm">
                                  {t(item.label)}
                                </span>
                                <ChevronRight className="size-5 shrink-0 text-slate-400 sm:size-6 lg:size-5" />
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
                {page === "dashboard" &&
                  isAdmin &&
                  (() => {
                    const completedRoutes = routes.filter((route) => {
                      const visits = routeVisits.filter((visit) => visit.route_id === route.id);
                      return (
                        visits.length > 0 && visits.every((visit) => visit.status === "completed")
                      );
                    }).length;
                    const routePercent = routes.length
                      ? Math.round((completedRoutes / routes.length) * 100)
                      : 0;
                    const completedVisits = routeVisits.filter(
                      (visit) => visit.status === "completed",
                    ).length;
                    const visitPercent = routeVisits.length
                      ? Math.round((completedVisits / routeVisits.length) * 100)
                      : 0;
                    const recentOrders = [...orders]
                      .sort(
                        (a, b) =>
                          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
                      )
                      .slice(0, 5);
                    const formatOrderTime = (value: string) => {
                      const date = new Date(value);
                      const today = new Date();
                      const sameDay = date.toDateString() === today.toDateString();
                      const yesterday = new Date(today);
                      yesterday.setDate(today.getDate() - 1);
                      const label = sameDay
                        ? "Hoje"
                        : date.toDateString() === yesterday.toDateString()
                          ? "Ontem"
                          : date.toLocaleDateString("pt-MZ", { day: "2-digit", month: "2-digit" });
                      return (
                        label +
                        ", " +
                        date.toLocaleTimeString("pt-MZ", { hour: "2-digit", minute: "2-digit" })
                      );
                    };
                    const statusLabel = (status: string) =>
                      status === "completed"
                        ? "Concluída"
                        : status === "pending"
                          ? "Pendente"
                          : status === "submitted"
                            ? "Enviada"
                            : status;
                    const ProgressRing = ({ value }: { value: number }) => (
                      <div
                        className="mx-auto grid size-[88px] place-items-center rounded-full"
                        style={{ background: `conic-gradient(#16a34a ${value}%, #e2e8f0 0)` }}
                      >
                        <div className="grid size-[68px] place-items-center rounded-full bg-white text-xl font-extrabold text-slate-800">
                          {value}%
                        </div>
                      </div>
                    );
                    return (
                      <div className="space-y-4">
                        <div>
                          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            Dashboard
                          </h2>
                          <p className="text-sm text-slate-500">Visão geral da sua operação</p>
                        </div>
                        <div className="grid gap-3 md:grid-cols-3">
                          <div className="flex min-h-[104px] items-center gap-3 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm">
                            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-600">
                              <ShoppingCart className="size-6" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-600">
                                Total de Encomendas
                              </p>
                              <p className="mt-0.5 text-3xl font-extrabold leading-none text-slate-900">
                                {orders.length}
                              </p>
                              <p className="mt-2 text-[10px] text-slate-500">
                                Últimas 10 encomendas
                              </p>
                            </div>
                          </div>
                          <div className="flex min-h-[104px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                              <RouteIcon className="size-6" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-600">Rotas</p>
                              <p className="mt-0.5 text-3xl font-extrabold leading-none text-slate-900">
                                {routePercent}%
                              </p>
                              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-green-600 to-emerald-400"
                                  style={{ width: `${routePercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex min-h-[104px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-green-100 text-green-600">
                              <ClipboardList className="size-6" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-600">Visitas</p>
                              <p className="mt-0.5 text-3xl font-extrabold leading-none text-slate-900">
                                {visitPercent}%
                              </p>
                              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-lime-600 to-green-500"
                                  style={{ width: `${visitPercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(230px,0.8fr)]">
                          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                              <h3 className="text-sm font-extrabold text-slate-900">
                                Últimas Encomendas
                              </h3>
                              <button
                                onClick={() => setPage("history")}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                              >
                                Ver todas <ChevronRight className="size-3.5" />
                              </button>
                            </div>
                            <div className="divide-y divide-slate-100 px-3">
                              {recentOrders.map((order, index) => {
                                const client = companies.find(
                                  (company) => company.id === order.company_id,
                                );
                                const complete = order.status === "completed";
                                return (
                                  <div
                                    key={order.id}
                                    className="flex min-w-0 items-center gap-2.5 py-2.5"
                                  >
                                    <div
                                      className={`grid size-8 shrink-0 place-items-center rounded-lg ${complete ? "bg-sky-50 text-sky-600" : "bg-orange-50 text-orange-500"}`}
                                    >
                                      <ShoppingCart className="size-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-bold text-slate-800">
                                        #ENQ-{String(orders.length - index).padStart(5, "0")}
                                      </p>
                                      <p className="truncate text-[10px] text-slate-500">
                                        Cliente: {client?.short_name || client?.name || "Cliente"}
                                      </p>
                                    </div>
                                    <span className="hidden shrink-0 text-[10px] text-slate-400 sm:block">
                                      {formatOrderTime(order.created_at)}
                                    </span>
                                    <span
                                      className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${complete ? "bg-green-100 text-green-700" : order.status === "pending" ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"}`}
                                    >
                                      {statusLabel(order.status)}
                                    </span>
                                  </div>
                                );
                              })}
                              {!recentOrders.length && (
                                <Empty text="Ainda não existem encomendas." />
                              )}
                            </div>
                          </section>
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                            <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                              <h3 className="text-xs font-extrabold text-slate-900">
                                Progresso das Rotas
                              </h3>
                              <div className="mt-3">
                                <ProgressRing value={routePercent} />
                              </div>
                              <p className="mt-2 text-center text-xs font-bold text-slate-800">
                                {completedRoutes} de {routes.length} rotas
                              </p>
                              <p className="text-center text-[10px] text-slate-500">concluídas</p>
                            </section>
                            <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                              <h3 className="text-xs font-extrabold text-slate-900">
                                Progresso das Visitas
                              </h3>
                              <div className="mt-3">
                                <ProgressRing value={visitPercent} />
                              </div>
                              <p className="mt-2 text-center text-xs font-bold text-slate-800">
                                {completedVisits} de {routeVisits.length} visitas
                              </p>
                              <p className="text-center text-[10px] text-slate-500">concluídas</p>
                            </section>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                {page === "orders" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold">{t("Encomendas")}</h2>
                        <p className="text-sm text-slate-500">
                          {t("Escolha os produtos e adicione-os ao carrinho para finalizar.")}
                        </p>
                      </div>
                      <button
                        onClick={() => setCartOpen(true)}
                        aria-label={`Abrir carrinho, ${cart.reduce((sum, item) => sum + item.quantity, 0)} unidades`}
                        title="Abrir carrinho"
                        className="relative grid size-12 place-items-center rounded-xl bg-emerald-700 text-white shadow-sm transition hover:bg-emerald-800"
                      >
                        <ShoppingCart className="h-6 w-6" aria-hidden="true" />
                        <span className="absolute -right-2 -top-2 grid min-h-6 min-w-6 place-items-center rounded-full border-2 border-white bg-white px-1 text-xs font-bold text-emerald-800">
                          {cart.reduce((sum, item) => sum + item.quantity, 0)}
                        </span>
                      </button>
                    </div>
                    <div className="rounded-2xl border bg-white p-3 shadow-sm">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          ⌕
                        </span>
                        <input
                          className="w-full rounded-xl border-0 bg-slate-50 py-3 pl-11 pr-4 outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-600"
                          placeholder={t("Pesquisar produto (nome, código ou referência)")}
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                        <button
                          onClick={() => setBrandFilter("all")}
                          className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold ${brandFilter === "all" ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                        >
                          {t("Todos")}
                        </button>
                        {brands
                          .filter((brand) =>
                            products.some(
                              (product) => product.active && product.brand_id === brand.id,
                            ),
                          )
                          .map((brand) => (
                            <button
                              key={brand.id}
                              onClick={() => setBrandFilter(brand.id)}
                              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold ${brandFilter === brand.id ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                            >
                              {brand.name}
                            </button>
                          ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-slate-500">
                        <strong className="text-slate-800">{filteredProducts.length}</strong>
                        {t("produtos")}
                      </p>
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-slate-500">{t("Ordenar por:")}</label>
                        <select
                          className="rounded-lg border bg-white px-3 py-2 text-sm"
                          value={productSort}
                          onChange={(e) => setProductSort(e.target.value)}
                        >
                          <option value="name">{t("Nome")}</option>
                          <option value="code">{t("Código")}</option>
                        </select>
                        <div className="flex rounded-lg border bg-white p-1">
                          <button
                            aria-label={t("Vista em grelha")}
                            title={t("Grelha")}
                            onClick={() => setCatalogView("grid")}
                            className={`rounded-md px-3 py-1.5 ${catalogView === "grid" ? "bg-emerald-100 text-emerald-800" : "text-slate-500"}`}
                          >
                            ▦
                          </button>
                          <button
                            aria-label={t("Vista em lista")}
                            title={t("Lista")}
                            onClick={() => setCatalogView("list")}
                            className={`rounded-md px-3 py-1.5 ${catalogView === "list" ? "bg-emerald-100 text-emerald-800" : "text-slate-500"}`}
                          >
                            ☰
                          </button>
                        </div>
                      </div>
                    </div>
                    <div
                      className={
                        catalogView === "grid"
                          ? "grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
                          : "space-y-2"
                      }
                    >
                      {[...filteredProducts]
                        .sort((a, b) =>
                          productSort === "code"
                            ? a.code.localeCompare(b.code, "pt")
                            : a.name.localeCompare(b.name, "pt"),
                        )
                        .map((product) => {
                          const selected = cart.find((item) => item.product.id === product.id);
                          return (
                            <article
                              key={product.id}
                              className={`relative overflow-hidden rounded-lg border bg-card text-card-foreground transition hover:border-primary hover:shadow-sm ${selected ? "border-primary ring-1 ring-primary/20" : ""} ${catalogView === "list" ? "flex items-center gap-2 p-2" : ""}`}
                            >
                              {selected && (
                                <span className="absolute right-2 top-2 z-10 grid size-5 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                                  ✓
                                </span>
                              )}
                              <div
                                className={
                                  catalogView === "grid"
                                    ? "flex h-36 items-center justify-center overflow-hidden product-photo p-1 sm:h-48"
                                    : "flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md product-photo p-1"
                                }
                              >
                                {product.image_url ? (
                                  <img
                                    loading="lazy"
                                    width={800}
                                    height={800}
                                    src={product.image_url}
                                    alt={product.name}
                                    className="block h-full w-full object-contain"
                                  />
                                ) : (
                                  <span className="text-2xl">📦</span>
                                )}
                              </div>
                              <div
                                className={
                                  catalogView === "grid"
                                    ? "min-w-0 space-y-1 p-2"
                                    : "min-w-0 flex-1 space-y-1"
                                }
                              >
                                <p className="truncate text-[10px] font-semibold uppercase text-primary">
                                  Cód.: {product.code}
                                </p>
                                <h3
                                  title={product.name}
                                  className="line-clamp-2 min-h-8 break-words text-xs font-semibold leading-4 text-card-foreground"
                                >
                                  {product.name}
                                </h3>
                                <p className="truncate text-[10px] text-muted-foreground">
                                  {brands.find((b) => b.id === product.brand_id)?.name ??
                                    "Sem marca"}{" "}
                                  · {product.unit}
                                </p>
                                <p className="text-xs font-bold text-emerald-700">
                                  {Number(product.price ?? 0).toLocaleString("pt-MZ", {
                                    style: "currency",
                                    currency: "MZN",
                                  })}
                                </p>
                                <div
                                  className={
                                    catalogView === "grid"
                                      ? "mt-1 flex items-center justify-between gap-1 rounded-md border bg-muted p-0.5"
                                      : "mt-1 flex w-fit items-center gap-2 rounded-md border bg-muted p-0.5"
                                  }
                                >
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    title={`Diminuir ${product.name}`}
                                    aria-label={`Diminuir ${product.name}`}
                                    disabled={!selected}
                                    onClick={() =>
                                      setCart((current) =>
                                        current
                                          .map((item) =>
                                            item.product.id === product.id
                                              ? {
                                                  ...item,
                                                  quantity: Math.max(0, item.quantity - 1),
                                                }
                                              : item,
                                          )
                                          .filter((item) => item.quantity > 0),
                                      )
                                    }
                                    className="size-6 shrink-0 rounded-sm p-0 text-base disabled:opacity-30"
                                  >
                                    −
                                  </Button>
                                  <span className="min-w-4 text-center text-xs font-semibold tabular-nums">
                                    {selected?.quantity ?? 0}
                                  </span>
                                  <Button
                                    size="icon"
                                    title={`Adicionar ${product.name}`}
                                    aria-label={`Adicionar ${product.name}`}
                                    onClick={() => addToCart(product)}
                                    className="size-6 shrink-0 rounded-sm p-0 text-base"
                                  >
                                    +
                                  </Button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                    </div>
                    {!filteredProducts.length && (
                      <Empty
                        text={t("Não existem produtos activos para esta pesquisa ou categoria.")}
                      />
                    )}
                    {cartOpen && (
                      <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
                        onClick={() => setCartOpen(false)}
                      >
                        <section
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="cart-title"
                          className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between gap-3 border-b pb-4">
                            <div>
                              <h3 id="cart-title" className="text-xl font-bold">
                                {t("O seu carrinho")}
                              </h3>
                              <p className="text-sm text-slate-500">
                                {cart.length} produtos ·{" "}
                                {cart.reduce((sum, item) => sum + item.quantity, 0)} unidades
                              </p>
                            </div>
                            <button
                              aria-label={t("Fechar carrinho")}
                              onClick={() => setCartOpen(false)}
                              className="grid size-9 place-items-center rounded-full bg-slate-100 text-xl"
                            >
                              ×
                            </button>
                          </div>
                          <div className="divide-y">
                            {cart.map(({ product, quantity }) => (
                              <div key={product.id} className="flex items-center gap-3 py-4">
                                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl product-photo p-1">
                                  {product.image_url ? (
                                    <img
                                      loading="lazy"
                                      width={800}
                                      height={800}
                                      src={product.image_url}
                                      alt=""
                                      className="block h-full w-full object-contain"
                                    />
                                  ) : (
                                    <span className="text-2xl">📦</span>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold">{product.name}</p>
                                  <p className="text-xs text-slate-500">
                                    {product.code} · {product.unit}
                                  </p>
                                  <div className="mt-2 flex items-center gap-2">
                                    <button
                                      onClick={() =>
                                        setCart((c) =>
                                          c
                                            .map((i) =>
                                              i.product.id === product.id
                                                ? { ...i, quantity: Math.max(0, i.quantity - 1) }
                                                : i,
                                            )
                                            .filter((i) => i.quantity > 0),
                                        )
                                      }
                                      className="size-7 rounded-lg border"
                                    >
                                      −
                                    </button>
                                    <span className="min-w-5 text-center text-sm font-semibold">
                                      {quantity}
                                    </span>
                                    <button
                                      onClick={() =>
                                        setCart((c) =>
                                          c.map((i) =>
                                            i.product.id === product.id
                                              ? { ...i, quantity: i.quantity + 1 }
                                              : i,
                                          ),
                                        )
                                      }
                                      className="size-7 rounded-lg border"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    setCart((c) => c.filter((i) => i.product.id !== product.id))
                                  }
                                  className="text-xs font-semibold text-red-600"
                                >
                                  {t("Remover")}
                                </button>
                              </div>
                            ))}
                          </div>
                          {!cart.length && (
                            <p className="py-8 text-center text-sm text-slate-500">
                              {t(
                                "O carrinho está vazio. Adicione produtos ao catálogo para continuar.",
                              )}
                            </p>
                          )}
                          <label className="mt-4 block text-sm font-semibold">
                            {t("Empresa")}
                            <select
                              className="mt-2 w-full rounded-xl border bg-white px-3 py-3 font-normal"
                              value={companyId}
                              onChange={(e) => setCompanyId(e.target.value)}
                            >
                              <option value="">{t("Seleccionar empresa")}</option>
                              {activeCompanies.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                            <button
                              onClick={() => setCartOpen(false)}
                              className="rounded-xl border px-4 py-3 text-sm font-semibold"
                            >
                              {t("Continuar a escolher produtos")}
                            </button>
                            <button
                              disabled={busy || !cart.length}
                              onClick={() => void finalizeOrder()}
                              className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              {busy ? "A guardar…" : "Confirmar e finalizar encomenda"}
                            </button>
                          </div>
                        </section>
                      </div>
                    )}
                  </div>
                )}

                {page === "routes" && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-2xl font-bold">{t("Rotas por dia")}</h2>
                      <p className="text-sm text-slate-500">
                        {t(
                          "As empresas são atribuídas pelo administrador. O utilizador acompanha e actualiza as visitas.",
                        )}
                      </p>
                    </div>
                    <div className="rounded-2xl border bg-white p-4">
                      <label className="text-sm font-semibold">
                        {t("Data da rota")}
                        <input
                          type="date"
                          className="ml-3 rounded-lg border px-3 py-2 font-normal"
                          value={routeDate}
                          onChange={(e) => setRouteDate(e.target.value)}
                        />
                      </label>
                    </div>
                    {isAdmin && (
                      <div className="rounded-2xl border bg-white p-5">
                        <h3 className="font-bold">{t("Atribuir rota diária")}</h3>
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                          <select
                            className="rounded-xl border px-3 py-3"
                            value={assignedUser}
                            onChange={(e) => setAssignedUser(e.target.value)}
                          >
                            <option value="">{t("Seleccionar responsável")}</option>
                            {users
                              .filter((u) => u.active && !u.isAdmin)
                              .map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.username}
                                </option>
                              ))}
                          </select>
                          <p className="rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-600">
                            {t("Seleccione as empresas pela ordem em que devem ser visitadas.")}
                          </p>
                        </div>
                        <div className="mt-3 space-y-4">
                          {zones.map((zone) => (
                            <section key={zone.id} className="rounded-xl border p-3">
                              <h4 className="mb-2 text-sm font-bold">
                                {zone.area} · {zone.name}
                              </h4>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {activeCompanies
                                  .filter((company) => company.zone_id === zone.id)
                                  .map((company) => (
                                    <label
                                      key={company.id}
                                      className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={routeCompanyIds.includes(company.id)}
                                        onChange={(e) =>
                                          setRouteCompanyIds((current) =>
                                            e.target.checked
                                              ? [...current, company.id]
                                              : current.filter((id) => id !== company.id),
                                          )
                                        }
                                      />
                                      {company.short_name || company.name}
                                    </label>
                                  ))}
                              </div>
                            </section>
                          ))}
                          {activeCompanies.some((company) => !company.zone_id) && (
                            <section className="rounded-xl border p-3">
                              <h4 className="mb-2 text-sm font-bold">Sem zona atribuída</h4>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {activeCompanies
                                  .filter((company) => !company.zone_id)
                                  .map((company) => (
                                    <label
                                      key={company.id}
                                      className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-sm"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={routeCompanyIds.includes(company.id)}
                                        onChange={(e) =>
                                          setRouteCompanyIds((current) =>
                                            e.target.checked
                                              ? [...current, company.id]
                                              : current.filter((id) => id !== company.id),
                                          )
                                        }
                                      />
                                      {company.short_name || company.name}
                                    </label>
                                  ))}
                              </div>
                            </section>
                          )}
                        </div>
                        <button
                          disabled={busy}
                          onClick={() => void createRoute()}
                          className="mt-4 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white"
                        >
                          {t("Guardar rota")}
                        </button>
                      </div>
                    )}
                    {routes
                      .filter(
                        (r) =>
                          r.route_date === routeDate && (isAdmin || r.assigned_user_id === userId),
                      )
                      .map((route) => (
                        <div key={route.id} className="rounded-2xl border bg-white p-5">
                          <div className="flex flex-wrap justify-between gap-2">
                            <h3 className="font-bold">Rota de {route.route_date}</h3>
                            <span className="text-xs text-slate-500">
                              Responsável:{" "}
                              {users.find((u) => u.id === route.assigned_user_id)?.username ??
                                (route.assigned_user_id === userId
                                  ? username
                                  : "Utilizador atribuído")}
                            </span>
                          </div>
                          <div className="mt-4 space-y-3">
                            {routeVisits
                              .filter((v) => v.route_id === route.id)
                              .sort((a, b) => a.position - b.position)
                              .map((visit, index) => (
                                <div
                                  key={visit.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
                                >
                                  <div>
                                    <p className="text-xs text-slate-400">Paragem {index + 1}</p>
                                    <p className="font-semibold">
                                      {companies.find((c) => c.id === visit.company_id)?.name ??
                                        "Empresa"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {t(routeStatus(visit.status))} ·{" "}
                                      {zones.find(
                                        (zone) =>
                                          zone.id ===
                                          companies.find(
                                            (company) => company.id === visit.company_id,
                                          )?.zone_id,
                                      )?.area ?? "Sem zona"}{" "}
                                      /{" "}
                                      {zones.find(
                                        (zone) =>
                                          zone.id ===
                                          companies.find(
                                            (company) => company.id === visit.company_id,
                                          )?.zone_id,
                                      )?.name ?? ""}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      setSelectedVisit(visit);
                                      setVisitNote(visit.notes ?? "");
                                      setPage("client");
                                    }}
                                    className="rounded-lg border px-3 py-2 text-sm font-semibold"
                                  >
                                    Abrir cliente
                                  </button>
                                  {!isAdmin &&
                                    route.assigned_user_id === userId &&
                                    (visit.status === "completed" ? (
                                      <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                                        {t("✓ Concluída")}
                                      </span>
                                    ) : (
                                      <button
                                        onClick={() => void updateRouteVisit(visit, "completed")}
                                        className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                                      >
                                        {t("Confirmar conclusão")}
                                      </button>
                                    ))}
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    {!routes.some(
                      (r) =>
                        r.route_date === routeDate && (isAdmin || r.assigned_user_id === userId),
                    ) && <Empty text={t("Não existe uma rota atribuída para esta data.")} />}
                  </div>
                )}

                {page === "products" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">Produtos</h2>
                        <p className="text-sm text-slate-500">
                          Consulte todos os produtos do catálogo.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          if (editingProduct) {
                            cancelProductEdit();
                          } else {
                            setShowProductForm(true);
                          }
                        }}
                        className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        + Adicionar novo produto
                      </button>
                    </div>
                    {showProductForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/50 p-3"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            setShowProductForm(false);
                            cancelProductEdit();
                          }
                        }}
                      >
                        <form
                          ref={productFormRef}
                          onSubmit={addProduct}
                          className="w-full max-w-4xl rounded-2xl border bg-white p-4 shadow-2xl"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-lg font-bold">
                              {t(editingProduct ? "Editar produto" : "Adicionar novo produto")}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setShowProductForm(false);
                                cancelProductEdit();
                              }}
                              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <input
                              required
                              className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                              placeholder={t("Nome do produto")}
                              value={productForm.name}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, name: e.target.value }))
                              }
                            />
                            <input
                              required
                              className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                              placeholder={t("Código / Artigo")}
                              value={productForm.code}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, code: e.target.value }))
                              }
                            />
                            <select
                              required
                              className="min-w-0 rounded-lg border bg-white px-3 py-2 text-sm"
                              value={productForm.category_id}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, category_id: e.target.value }))
                              }
                            >
                              <option value="">{t("Seleccionar categoria / tipo")}</option>
                              {categories
                                .filter((category) => category.active)
                                .map((category) => (
                                  <option key={category.id} value={category.id}>
                                    {category.name}
                                  </option>
                                ))}
                            </select>
                            <select
                              required
                              className="min-w-0 rounded-lg border bg-white px-3 py-2 text-sm"
                              value={productForm.brand_id}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, brand_id: e.target.value }))
                              }
                            >
                              <option value="">{t("Seleccionar marca")}</option>
                              {brands
                                .filter((b) => b.active)
                                .map((b) => (
                                  <option key={b.id} value={b.id}>
                                    {b.name}
                                  </option>
                                ))}
                            </select>
                            <input
                              className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                              placeholder={t("Unidade (ex.: UN)")}
                              value={productForm.unit}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, unit: e.target.value }))
                              }
                            />
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="min-w-0 rounded-lg border px-3 py-2 text-sm"
                              placeholder="Preço (MT)"
                              value={productForm.price}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, price: e.target.value }))
                              }
                            />
                            <input
                              className="min-w-0 rounded-lg border px-3 py-2 text-sm sm:col-span-3"
                              placeholder={t("Descrição adicional")}
                              value={productForm.description}
                              onChange={(e) =>
                                setProductForm((p) => ({ ...p, description: e.target.value }))
                              }
                            />
                            <div className="flex min-w-0 items-center gap-3 rounded-lg border border-dashed px-3 py-2 sm:col-span-3">
                              <div className="min-w-0 flex-1">
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                  {t("Fotografia do produto (opcional)")}
                                </label>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif"
                                  className="block w-full min-w-0 text-xs file:mr-2 file:rounded-md file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-800"
                                  onChange={(e) => setProductImageFile(e.target.files?.[0] ?? null)}
                                />
                                <p className="mt-1 truncate text-[11px] text-slate-500">
                                  {productImageFile
                                    ? productImageFile.name
                                    : productForm.image_url
                                      ? "A fotografia actual será mantida se não escolher outra."
                                      : "Seleccione uma imagem (máximo 20 MB)."}
                                </p>
                              </div>
                              {(productImagePreview || productForm.image_url) && (
                                <img
                                  src={productImagePreview || productForm.image_url}
                                  alt="Pré-visualização do produto"
                                  className="h-14 w-14 shrink-0 rounded-md border bg-white object-contain p-1"
                                />
                              )}
                              {editingProduct && productForm.image_url && !productImageFile && (
                                <button
                                  type="button"
                                  onClick={() => void removeProductImage()}
                                  className="shrink-0 rounded-md border border-red-200 px-2 py-1.5 text-xs text-red-600"
                                >
                                  Eliminar
                                </button>
                              )}
                              {productImageFile && (
                                <button
                                  type="button"
                                  onClick={() => setProductImageFile(null)}
                                  className="shrink-0 rounded-md border px-2 py-1.5 text-xs"
                                >
                                  Limpar
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="mt-3 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowProductForm(false);
                                cancelProductEdit();
                              }}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              {t("Cancelar")}
                            </button>
                            <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">
                              {editingProduct ? "Guardar alterações" : "Criar produto"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                    <div className="rounded-2xl border bg-white p-5">
                      <h3 className="font-bold">
                        {t("Catálogo")} ({products.length})
                      </h3>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <input
                          value={catalogNameFilter}
                          onChange={(e) => setCatalogNameFilter(e.target.value)}
                          placeholder={t("Filtrar por nome")}
                          aria-label={t("Filtrar por nome")}
                          className="w-full rounded-xl border px-3 py-2"
                        />
                        <input
                          value={catalogCodeFilter}
                          onChange={(e) => setCatalogCodeFilter(e.target.value)}
                          placeholder={t("Filtrar por código")}
                          aria-label={t("Filtrar por código")}
                          className="w-full rounded-xl border px-3 py-2"
                        />
                        <select
                          value={catalogBrandFilter}
                          onChange={(e) => setCatalogBrandFilter(e.target.value)}
                          aria-label={t("Filtrar por marca")}
                          className="w-full rounded-xl border bg-white px-3 py-2"
                        >
                          <option value="all">{t("Todas as marcas")}</option>
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mt-3 divide-y">
                        {products
                          .filter(
                            (p) =>
                              p.name
                                .toLocaleLowerCase("pt-MZ")
                                .includes(catalogNameFilter.trim().toLocaleLowerCase("pt-MZ")) &&
                              p.code
                                .toLocaleLowerCase("pt-MZ")
                                .includes(catalogCodeFilter.trim().toLocaleLowerCase("pt-MZ")) &&
                              (catalogBrandFilter === "all" || p.brand_id === catalogBrandFilter),
                          )
                          .map((p) => (
                            <div
                              key={p.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border bg-slate-50">
                                  {p.image_url ? (
                                    <img
                                      src={p.image_url}
                                      alt={p.name}
                                      loading="lazy"
                                      className="h-full w-full object-contain p-1"
                                    />
                                  ) : (
                                    <Package className="h-6 w-6 text-slate-300" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold">{p.name}</p>
                                  <p className="text-xs text-slate-500">
                                    {p.code} · {p.unit} ·{" "}
                                    {brands.find((b) => b.id === p.brand_id)?.name ?? "Sem marca"} ·{" "}
                                    {t(p.active ? "Activo" : "Inactivo")}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => startProductEdit(p)}
                                  className="rounded-lg border px-3 py-2 text-sm"
                                >
                                  {t("Editar")}
                                </button>
                                <button
                                  onClick={() => void toggleProduct(p)}
                                  className="rounded-lg border px-3 py-2 text-sm"
                                >
                                  {p.active ? "Desactivar" : "Activar"}
                                </button>
                                <button
                                  onClick={() => void deleteProduct(p)}
                                  className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                                >
                                  {t("Remover")}
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {page === "categories" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">Categorias</h2>
                        <p className="text-sm text-slate-500">
                          Todas as categorias disponíveis no catálogo.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingCategory(null);
                          setNewCategory("");
                          setShowCategoryForm(true);
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                      >
                        + Criar categoria
                      </button>
                    </div>
                    <div className="rounded-2xl border bg-white p-4 divide-y">
                      {categories.map((category) => (
                        <div
                          key={category.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="font-semibold">{category.name}</p>
                            <p className="text-xs text-slate-500">
                              {
                                products.filter((product) => product.category_id === category.id)
                                  .length
                              }{" "}
                              produtos associados · {category.active ? "Ativa" : "Inativa"}
                            </p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setEditingCategory(category);
                                setNewCategory(category.name);
                                setShowCategoryForm(true);
                              }}
                              className="rounded-md border px-2.5 py-1.5 text-xs font-medium text-blue-700"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => void toggleCategory(category)}
                              className="rounded-md border px-2.5 py-1.5 text-xs font-medium text-slate-700"
                            >
                              {category.active ? "Desactivar" : "Activar"}
                            </button>
                          </div>
                        </div>
                      ))}
                      {!categories.length && <Empty text="Ainda não existem categorias." />}
                    </div>
                    {showCategoryForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            setShowCategoryForm(false);
                            setEditingCategory(null);
                          }
                        }}
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void addCategory();
                            setShowCategoryForm(false);
                          }}
                          className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">
                              {editingCategory ? "Editar categoria" : "Criar categoria"}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setShowCategoryForm(false);
                                setEditingCategory(null);
                              }}
                              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                            >
                              ✕
                            </button>
                          </div>
                          <label className="mt-5 block text-sm font-medium">
                            Nome da categoria
                          </label>
                          <input
                            autoFocus
                            required
                            className="mt-1.5 w-full rounded-lg border px-3 py-2.5"
                            placeholder="Nome da categoria"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                          />
                          <div className="mt-5 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowCategoryForm(false);
                                setEditingCategory(null);
                              }}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              Cancelar
                            </button>
                            <button className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white">
                              {editingCategory ? "Guardar alterações" : "Criar categoria"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {page === "brands" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">Marcas</h2>
                        <p className="text-sm text-slate-500">
                          Todas as marcas registadas no catálogo.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingBrand(null);
                          setNewBrand("");
                          setShowBrandForm(true);
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                      >
                        + Criar marca
                      </button>
                    </div>
                    <div className="rounded-2xl border bg-white p-4 divide-y">
                      {brands.map((brand) => (
                        <div
                          key={brand.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="font-semibold">{brand.name}</p>
                            <p className="text-xs text-slate-500">
                              {products.filter((product) => product.brand_id === brand.id).length}{" "}
                              produtos associados · {brand.active ? "Ativa" : "Inativa"}
                            </p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setEditingBrand(brand);
                                setNewBrand(brand.name);
                                setShowBrandForm(true);
                              }}
                              className="rounded-md border px-2.5 py-1.5 text-xs font-medium text-blue-700"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => void toggleBrand(brand)}
                              className="rounded-md border px-2.5 py-1.5 text-xs font-medium text-slate-700"
                            >
                              {brand.active ? "Desactivar" : "Activar"}
                            </button>
                          </div>
                        </div>
                      ))}
                      {!brands.length && <Empty text="Ainda não existem marcas." />}
                    </div>
                    {showBrandForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            setShowBrandForm(false);
                            setEditingBrand(null);
                          }
                        }}
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void addBrand();
                            setShowBrandForm(false);
                          }}
                          className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">
                              {editingBrand ? "Editar marca" : "Criar marca"}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setShowBrandForm(false);
                                setEditingBrand(null);
                              }}
                              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                            >
                              ✕
                            </button>
                          </div>
                          <label className="mt-5 block text-sm font-medium">Nome da marca</label>
                          <input
                            autoFocus
                            required
                            className="mt-1.5 w-full rounded-lg border px-3 py-2.5"
                            placeholder="Nome da marca"
                            value={newBrand}
                            onChange={(e) => setNewBrand(e.target.value)}
                          />
                          <div className="mt-5 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowBrandForm(false);
                                setEditingBrand(null);
                              }}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              Cancelar
                            </button>
                            <button className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white">
                              {editingBrand ? "Guardar alterações" : "Criar marca"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {page === "client" && selectedVisit && (
                  <div className="mx-auto max-w-3xl space-y-5">
                    <button
                      onClick={() => setPage("routes")}
                      className="text-sm font-semibold text-emerald-700"
                    >
                      ← Voltar às rotas
                    </button>
                    <section className="rounded-2xl border bg-white p-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        Página do cliente
                      </p>
                      <h2 className="mt-1 text-2xl font-bold">
                        {companies.find((company) => company.id === selectedVisit.company_id)
                          ?.name ?? "Cliente"}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {companies.find((company) => company.id === selectedVisit.company_id)
                          ?.address ?? "Endereço não indicado"}
                      </p>
                      <p className="text-sm text-slate-500">
                        {companies.find((company) => company.id === selectedVisit.company_id)
                          ?.reference ?? "Sem referência"}
                      </p>
                      <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <button
                          onClick={() => void updateRouteVisit(selectedVisit, "completed")}
                          className="rounded-xl bg-emerald-600 px-4 py-4 font-bold text-white"
                        >
                          ✓ Marcar como Visto
                        </button>
                        <button
                          onClick={() => document.getElementById("visit-notes")?.focus()}
                          className="rounded-xl bg-blue-600 px-4 py-4 font-bold text-white"
                        >
                          Anotações
                        </button>
                        <button
                          onClick={() => {
                            setCompanyId(selectedVisit.company_id);
                            setActiveVisitId(selectedVisit.id);
                            setPage("orders");
                          }}
                          className="rounded-xl bg-orange-500 px-4 py-4 font-bold text-white"
                        >
                          Encomendas
                        </button>
                      </div>
                      <p className="mt-3 text-xs text-slate-500">
                        Estado: {routeStatus(selectedVisit.status)}
                        {selectedVisit.completed_at
                          ? ` · Visitado às ${new Date(selectedVisit.completed_at).toLocaleTimeString("pt-MZ", { hour: "2-digit", minute: "2-digit" })}`
                          : ""}
                      </p>
                    </section>
                    <section className="rounded-2xl border bg-white p-5">
                      <h3 className="font-bold">Anotações da visita</h3>
                      <textarea
                        id="visit-notes"
                        rows={5}
                        className="mt-3 w-full rounded-xl border p-3"
                        placeholder="Registe observações sobre esta visita..."
                        value={visitNote}
                        onChange={(e) => setVisitNote(e.target.value)}
                      />
                      <button
                        onClick={() => void saveVisitNotes()}
                        className="mt-3 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white"
                      >
                        Guardar anotações
                      </button>
                    </section>
                  </div>
                )}

                {page === "zones" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">Zonas</h2>
                        <p className="text-sm text-slate-500">
                          Organize os clientes por zona e subzona.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingZone(null);
                          setNewZoneArea("");
                          setNewZoneName("");
                          setShowZoneForm(true);
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                      >
                        + Criar zona
                      </button>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {[...new Set(zones.map((zone) => zone.area))].map((area) => (
                        <article key={area} className="rounded-2xl border bg-white p-4">
                          <h3 className="font-bold">{area}</h3>
                          <div className="mt-3 space-y-2">
                            {zones
                              .filter((zone) => zone.area === area)
                              .map((zone) => (
                                <div key={zone.id} className="rounded-xl bg-slate-50 p-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-semibold">{zone.name}</p>
                                      <p className="text-xs text-slate-500">
                                        {
                                          companies.filter((company) => company.zone_id === zone.id)
                                            .length
                                        }{" "}
                                        clientes · {zone.active ? "Activa" : "Inactiva"}
                                      </p>
                                    </div>
                                    <div className="flex shrink-0 gap-1">
                                      <button
                                        onClick={() => {
                                          setEditingZone(zone);
                                          setNewZoneArea(zone.area);
                                          setNewZoneName(zone.name);
                                          setShowZoneForm(true);
                                        }}
                                        className="rounded-md border bg-white px-2 py-1 text-xs text-blue-700"
                                      >
                                        Editar
                                      </button>
                                      <button
                                        onClick={() => void toggleZone(zone)}
                                        className="rounded-md border bg-white px-2 py-1 text-xs"
                                      >
                                        {zone.active ? "Desactivar" : "Activar"}
                                      </button>
                                    </div>
                                  </div>
                                  <div className="mt-2 space-y-1">
                                    {companies
                                      .filter((company) => company.zone_id === zone.id)
                                      .map((company) => (
                                        <p key={company.id} className="text-xs text-slate-600">
                                          {company.short_name || company.name}
                                        </p>
                                      ))}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </article>
                      ))}
                    </div>
                    {showZoneForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            setShowZoneForm(false);
                            setEditingZone(null);
                          }
                        }}
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void createZone();
                            setShowZoneForm(false);
                          }}
                          className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">
                              {editingZone ? "Editar zona" : "Criar zona"}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setShowZoneForm(false);
                                setEditingZone(null);
                              }}
                              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="mt-5 grid gap-3">
                            <label className="text-sm font-medium">
                              Zona principal
                              <input
                                required
                                className="mt-1.5 w-full rounded-lg border px-3 py-2.5 font-normal"
                                placeholder="Ex.: Zimpeto"
                                value={newZoneArea}
                                onChange={(e) => setNewZoneArea(e.target.value)}
                              />
                            </label>
                            <label className="text-sm font-medium">
                              Subzona
                              <input
                                required
                                className="mt-1.5 w-full rounded-lg border px-3 py-2.5 font-normal"
                                placeholder="Ex.: Zona A"
                                value={newZoneName}
                                onChange={(e) => setNewZoneName(e.target.value)}
                              />
                            </label>
                          </div>
                          <div className="mt-5 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowZoneForm(false);
                                setEditingZone(null);
                              }}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              Cancelar
                            </button>
                            <button className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white">
                              {editingZone ? "Guardar alterações" : "Criar zona"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {page === "companies" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-900">Clientes</h2>
                        <p className="text-sm text-slate-500">Gerencie os seus clientes</p>
                      </div>
                      <button
                        onClick={() => setShowCompanyForm((value) => !value)}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
                      >
                        <span className="text-lg leading-none">+</span> Criar Cliente
                      </button>
                    </div>
                    {showCompanyForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) setShowCompanyForm(false);
                        }}
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void addCompany();
                            setShowCompanyForm(false);
                          }}
                          className="max-h-[90vh] w-full max-w-4xl overflow-y-auto grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xl sm:grid-cols-2 lg:grid-cols-3"
                        >
                          <input
                            required
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Nome completo"
                            value={newCompany}
                            onChange={(e) => setNewCompany(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Nome curto"
                            value={newCompanyShortName}
                            onChange={(e) => setNewCompanyShortName(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Endereço"
                            value={newCompanyAddress}
                            onChange={(e) => setNewCompanyAddress(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Referência"
                            value={newCompanyReference}
                            onChange={(e) => setNewCompanyReference(e.target.value)}
                          />
                          <select
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                            value={newCompanyZone}
                            onChange={(e) => setNewCompanyZone(e.target.value)}
                          >
                            <option value="">Sem zona atribuída</option>
                            {zones.map((zone) => (
                              <option key={zone.id} value={zone.id}>
                                {zone.area} · {zone.name}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                              Guardar Cliente
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowCompanyForm(false)}
                              className="rounded-lg border px-4 py-2.5 text-sm"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                    {editingCompany && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) setEditingCompany(null);
                        }}
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void saveCompanyEdit();
                          }}
                          className="max-h-[90vh] w-full max-w-4xl overflow-y-auto grid gap-3 rounded-xl border border-blue-200 bg-white p-4 shadow-2xl sm:grid-cols-2 lg:grid-cols-3"
                        >
                          <input
                            required
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Nome completo"
                            value={editedCompanyName}
                            onChange={(e) => setEditedCompanyName(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Nome curto"
                            value={editedCompanyShortName}
                            onChange={(e) => setEditedCompanyShortName(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Endereço"
                            value={editedCompanyAddress}
                            onChange={(e) => setEditedCompanyAddress(e.target.value)}
                          />
                          <input
                            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                            placeholder="Referência"
                            value={editedCompanyReference}
                            onChange={(e) => setEditedCompanyReference(e.target.value)}
                          />
                          <select
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                            value={editedCompanyZone}
                            onChange={(e) => setEditedCompanyZone(e.target.value)}
                          >
                            <option value="">Sem zona atribuída</option>
                            {zones.map((zone) => (
                              <option key={zone.id} value={zone.id}>
                                {zone.area} · {zone.name}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                              Guardar alterações
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCompany(null)}
                              className="rounded-lg border px-4 py-2.5 text-sm"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                          <thead className="bg-slate-50 text-slate-700">
                            <tr>
                              <th className="border-b border-r border-slate-200 px-4 py-3 font-semibold">
                                Nome Completo
                              </th>
                              <th className="border-b border-r border-slate-200 px-4 py-3 font-semibold">
                                Nome Curto
                              </th>
                              <th className="border-b border-r border-slate-200 px-4 py-3 font-semibold">
                                Endereço
                              </th>
                              <th className="border-b border-r border-slate-200 px-4 py-3 font-semibold">
                                Referência
                              </th>
                              <th className="border-b border-r border-slate-200 px-4 py-3 font-semibold">
                                Estado
                              </th>
                              <th className="border-b border-slate-200 px-4 py-3 text-center font-semibold">
                                Ações
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {companies
                              .slice((companyPage - 1) * 5, companyPage * 5)
                              .map((company) => (
                                <tr key={company.id} className="transition hover:bg-slate-50/70">
                                  <td className="border-b border-r border-slate-200 px-4 py-3 font-medium text-slate-800">
                                    {company.name}
                                  </td>
                                  <td className="border-b border-r border-slate-200 px-4 py-3 text-slate-700">
                                    {company.short_name || "—"}
                                  </td>
                                  <td className="border-b border-r border-slate-200 px-4 py-3 text-slate-700">
                                    {company.address || "—"}
                                  </td>
                                  <td className="border-b border-r border-slate-200 px-4 py-3 text-slate-700">
                                    {company.reference || "—"}
                                  </td>
                                  <td className="border-b border-r border-slate-200 px-4 py-3">
                                    <span
                                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${company.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
                                    >
                                      {company.active ? "Ativo" : "Inativo"}
                                    </span>
                                  </td>
                                  <td className="border-b border-slate-200 px-4 py-2">
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        aria-label={`Editar ${company.name}`}
                                        title="Editar"
                                        onClick={() => {
                                          setEditingCompany(company);
                                          setEditedCompanyName(company.name);
                                          setEditedCompanyShortName(company.short_name ?? "");
                                          setEditedCompanyAddress(company.address ?? "");
                                          setEditedCompanyReference(company.reference ?? "");
                                          setEditedCompanyZone(company.zone_id ?? "");
                                        }}
                                        className="grid size-9 place-items-center rounded-lg border border-slate-200 text-blue-600 transition hover:bg-blue-50"
                                      >
                                        <Pencil className="size-4" />
                                      </button>
                                      <button
                                        aria-label={`Eliminar ${company.name}`}
                                        title="Eliminar"
                                        onClick={() => void deleteCompany(company)}
                                        className="grid size-9 place-items-center rounded-lg border border-slate-200 text-red-600 transition hover:bg-red-50"
                                      >
                                        <Trash2 className="size-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            {!companies.length && (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="px-4 py-10 text-center text-sm text-slate-500"
                                >
                                  Ainda não existem clientes registados.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex items-center justify-end gap-2 px-4 py-3">
                        <button
                          disabled={companyPage <= 1}
                          onClick={() => setCompanyPage((value) => Math.max(1, value - 1))}
                          aria-label="Página anterior"
                          className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                        >
                          ‹
                        </button>
                        {Array.from(
                          { length: Math.max(1, Math.ceil(companies.length / 5)) },
                          (_, index) => index + 1,
                        ).map((number) => (
                          <button
                            key={number}
                            onClick={() => setCompanyPage(number)}
                            className={`grid size-9 place-items-center rounded-lg border text-sm font-semibold ${companyPage === number ? "border-green-600 bg-green-600 text-white" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                          >
                            {number}
                          </button>
                        ))}
                        <button
                          disabled={companyPage >= Math.max(1, Math.ceil(companies.length / 5))}
                          onClick={() =>
                            setCompanyPage((value) =>
                              Math.min(Math.max(1, Math.ceil(companies.length / 5)), value + 1),
                            )
                          }
                          aria-label="Próxima página"
                          className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
                        >
                          ›
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {page === "users" && isAdmin && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">{t("Utilizadores")}</h2>
                        <p className="text-sm text-slate-500">Gerencie os acessos à plataforma.</p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingUser(null);
                          setNewUsername("");
                          setNewPassword("");
                          setNewUserAdmin(false);
                          setShowUserForm(true);
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                      >
                        + Criar utilizador
                      </button>
                    </div>
                    <div className="rounded-2xl border bg-white p-4 divide-y">
                      {users.map((u) => (
                        <div
                          key={u.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="font-semibold">{u.username}</p>
                            <p className="text-xs text-slate-500">
                              {t(u.isAdmin ? "Administrador" : "Utilizador")} ·{" "}
                              {t(u.active ? "Activo" : "Desactivado")}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setEditingUser(u);
                              setShowUserForm(true);
                            }}
                            className="rounded-md border px-2.5 py-1.5 text-xs font-medium text-blue-700"
                          >
                            {t("Editar")}
                          </button>
                        </div>
                      ))}
                    </div>
                    {showUserForm && (
                      <div
                        className="fixed inset-0 z-[90] grid place-items-center bg-slate-950/50 p-4"
                        onMouseDown={(e) => {
                          if (e.target === e.currentTarget) {
                            setShowUserForm(false);
                            setEditingUser(null);
                          }
                        }}
                      >
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            await saveUser();
                            setShowUserForm(false);
                          }}
                          className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
                        >
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">
                              {editingUser ? "Editar utilizador" : "Criar utilizador"}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setShowUserForm(false);
                                setEditingUser(null);
                              }}
                              className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="mt-5 grid gap-3">
                            <input
                              required
                              minLength={3}
                              maxLength={40}
                              className="w-full rounded-lg border px-3 py-2.5"
                              placeholder={t("Nome de utilizador")}
                              value={editingUser?.username ?? newUsername}
                              onChange={(e) =>
                                editingUser
                                  ? setEditingUser({ ...editingUser, username: e.target.value })
                                  : setNewUsername(e.target.value)
                              }
                            />
                            {!editingUser && (
                              <input
                                required
                                minLength={8}
                                type="password"
                                className="w-full rounded-lg border px-3 py-2.5"
                                placeholder={t("Palavra-passe inicial")}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                              />
                            )}
                            <label className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={editingUser?.isAdmin ?? newUserAdmin}
                                onChange={(e) =>
                                  editingUser
                                    ? setEditingUser({ ...editingUser, isAdmin: e.target.checked })
                                    : setNewUserAdmin(e.target.checked)
                                }
                              />
                              {t("Acesso administrativo")}
                            </label>
                            {editingUser && (
                              <label className="flex items-center gap-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={editingUser.active}
                                  onChange={(e) =>
                                    setEditingUser({ ...editingUser, active: e.target.checked })
                                  }
                                />
                                {t("Conta activa")}
                              </label>
                            )}
                          </div>
                          <div className="mt-5 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowUserForm(false);
                                setEditingUser(null);
                              }}
                              className="rounded-lg border px-3 py-2 text-sm"
                            >
                              {t("Cancelar")}
                            </button>
                            <button
                              disabled={busy}
                              className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                            >
                              {t(editingUser ? "Guardar alterações" : "Criar utilizador")}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {page === "history" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-2xl font-bold">{t("Relatórios de Encomendas")}</h2>
                        <p className="text-sm text-slate-500">
                          {t(
                            isAdmin
                              ? "Consulte todas as encomendas do sistema."
                              : "Consulte as suas encomendas anteriores.",
                          )}
                        </p>
                      </div>
                      <select
                        className="rounded-xl border bg-white px-3 py-2"
                        value={historyFilter}
                        onChange={(e) => setHistoryFilter(e.target.value)}
                      >
                        <option value="all">{t("Todas as empresas")}</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>
                            {company.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-3">
                      {reportOrders.map((order) => (
                        <article key={order.id} className="rounded-2xl border bg-white p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-bold">
                                {companies.find((c) => c.id === order.company_id)?.name ??
                                  "Empresa"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {new Date(order.created_at).toLocaleString("pt-MZ")} ·{" "}
                                {orderItems.filter((i) => i.order_id === order.id).length} produtos
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {order.status !== "submitted" && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                                  {order.status}
                                </span>
                              )}
                              <button
                                onClick={() => void exportOrder(order)}
                                className="rounded-lg border px-3 py-2 text-sm font-semibold"
                              >
                                {t("Exportar Excel")}
                              </button>
                            </div>
                          </div>
                          <div className="mt-3 divide-y">
                            {orderItems
                              .filter((i) => i.order_id === order.id)
                              .map((item) => (
                                <div
                                  key={item.id}
                                  className="flex justify-between gap-3 py-2 text-sm"
                                >
                                  <span>
                                    {item.product_code} · {item.product_name}
                                  </span>
                                  <span className="font-semibold">
                                    {item.quantity.toFixed(2).replace(".", ",")} {item.unit}
                                  </span>
                                </div>
                              ))}
                          </div>
                        </article>
                      ))}
                      {!reportOrders.length && (
                        <Empty text={t("Ainda não existem encomendas neste histórico.")} />
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
      {confirmation && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/50 px-4 py-6"
          role="presentation"
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="confirmation-title" className="text-center text-lg font-bold text-slate-900">
              {t("Confirmar acção")}
            </h2>
            <p className="mt-3 text-center text-sm leading-6 text-slate-600">
              {confirmation.message}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
              >
                {t("Cancelar")}
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmation.action;
                  setConfirmation(null);
                  void action();
                }}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                {t("Confirmar")}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

const ICONS: Record<string, typeof Package> = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  routes: RouteIcon,
  catalog: Package,
  companies: Building2,
  users: Users,
  history: BarChart3,
};
function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}
function routeStatus(status: RouteVisit["status"]) {
  return (
    (
      {
        planned: "Planeada",
        in_progress: "Em curso",
        completed: "Concluída",
        not_visited: "Não realizada",
      } as Record<string, string>
    )[status] ?? status
  );
}

function buildXlsx(rows: (string | number)[][]): Blob {
  const esc = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const col = (index: number) => {
    let n = index + 1,
      out = "";
    while (n) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  };
  const sheetRows = rows
    .map((row, ri) => {
      const cells = row
        .map((value, ci) => {
          const ref = `${col(ci)}${ri + 1}`;
          if (typeof value === "number")
            return `<c r="${ref}"${ci === 10 && ri > 0 ? ' s="1"' : ""}><v>${value}</v></c>`;
          if (value === "") return `<c r="${ref}"/>`;
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
        })
        .join("");
      return `<row r="${ri + 1}">${cells}</row>`;
    })
    .join("");
  const files: Record<string, string> = {
    "[Content_Types].xml":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    "_rels/.rels":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    "xl/workbook.xml":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Encomenda" sheetId="1" r:id="rId1"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    "xl/styles.xml":
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    "xl/worksheets/sheet1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:P${rows.length}"/><sheetData>${sheetRows}</sheetData></worksheet>`,
  };
  const encoder = new TextEncoder();
  const crc32 = (data: Uint8Array) => {
    let crc = 0xffffffff;
    for (const byte of data) {
      crc ^= byte;
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };
  const local: Uint8Array<ArrayBuffer>[] = [],
    central: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;
  for (const [name, value] of Object.entries(files)) {
    const filename = encoder.encode(name),
      data = encoder.encode(value),
      crc = crc32(data);
    const lh = new Uint8Array(30 + filename.length + data.length),
      lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, filename.length, true);
    lh.set(filename, 30);
    lh.set(data, 30 + filename.length);
    local.push(lh);
    const ch = new Uint8Array(46 + filename.length),
      cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, filename.length, true);
    cv.setUint32(42, offset, true);
    ch.set(filename, 46);
    central.push(ch);
    offset += lh.length;
  }
  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22),
    ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, central.length, true);
  ev.setUint16(10, central.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...local, ...central, end], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
