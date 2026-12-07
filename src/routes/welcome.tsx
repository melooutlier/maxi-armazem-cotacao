import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, MapPinned, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import warehouse from "@/assets/welcome-warehouse.jpg.asset.json";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Bem-vindo | NESPECTION" },
      { name: "description", content: "Bem-vindo ao NESPECTION, sistema de gestão de operações." },
      { property: "og:title", content: "Bem-vindo | NESPECTION" },
      { property: "og:description", content: "Gestão de encomendas e rotas da equipa NESPECTION." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WelcomePage,
});

function WelcomePage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <header className="border-b border-brand-navy-foreground/10 bg-brand-navy text-brand-navy-foreground">
        <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/welcome" aria-label="NESPECTION — início" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-green text-brand-green-foreground"><Package className="size-6" strokeWidth={2} /></span>
            <span className="font-display text-lg font-bold sm:text-xl">NESPECTION</span>
          </Link>
          <Button asChild variant="ghost" className="shrink-0 text-brand-navy-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <Link to="/auth">Entrar <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </header>

      <section className="relative isolate flex min-h-[min(620px,70svh)] items-center overflow-hidden bg-brand-navy text-brand-navy-foreground">
        <img src={warehouse.url} alt="Corredores e prateleiras de um armazém" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-navy/80" />
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="mb-5 flex items-center gap-3 text-sm font-medium text-brand-green"><span aria-hidden="true" className="h-px w-8 bg-brand-green" />Bem-vindo ao</p>
          <h1 className="break-words font-display text-4xl font-bold leading-tight sm:text-6xl lg:text-7xl">NESPECTION</h1>
          <p className="mt-5 max-w-lg text-xl font-medium leading-relaxed text-brand-navy-foreground/90 sm:text-2xl">Gestão de Encomendas e Rotas</p>
          <Button asChild size="lg" className="mt-9 h-12 bg-brand-green px-6 text-base font-semibold text-brand-green-foreground hover:bg-brand-green/90">
            <Link to="/auth">Entrar no sistema <ArrowRight aria-hidden="true" className="ml-3" /></Link>
          </Button>
        </div>
      </section>

      <section aria-label="Operações" className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-border px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
          {[
            { icon: Package, label: "Encomendas" },
            { icon: MapPinned, label: "Rotas" },
            { icon: BarChart3, label: "Histórico e relatórios" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-4 py-6 sm:justify-center sm:px-4 sm:py-9">
              <Icon aria-hidden="true" className="size-6 shrink-0 text-success" strokeWidth={1.7} />
              <span className="text-sm font-semibold text-card-foreground sm:text-base">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:px-8">
        <span className="font-display font-semibold">NESPECTION</span>
        <span>Gestão e organização</span>
      </footer>
    </main>
  );
}
