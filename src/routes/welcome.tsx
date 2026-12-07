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
    <main className="flex h-svh max-h-svh flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0 border-b border-brand-navy-foreground/10 bg-brand-navy text-brand-navy-foreground">
        <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/welcome" aria-label="NESPECTION — início" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-green text-brand-green-foreground"><Package className="size-6" strokeWidth={2} /></span>
            <span className="font-display text-lg font-bold sm:text-xl">NESPECTION</span>
          </Link>
        </div>
      </header>

      <section className="relative isolate flex min-h-0 flex-1 items-center overflow-hidden bg-brand-navy text-brand-navy-foreground">
        <img src={warehouse.url} alt="Corredores e prateleiras de um armazém" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-navy/80" />
        <div className="mx-auto w-full max-w-6xl px-5 py-5 sm:px-8 sm:py-8">
          <p className="mb-3 text-sm font-medium text-brand-green">Bem-vindo ao</p>
          <h1 className="break-words font-display text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">NESPECTION</h1>
          <p className="mt-3 max-w-lg text-lg font-medium leading-relaxed text-brand-navy-foreground/90 sm:text-xl">Gestão de Encomendas e Rotas</p>
          <Button asChild size="lg" className="mt-6 h-11 bg-brand-green px-6 text-base font-semibold text-brand-green-foreground hover:bg-brand-green/90">
            <Link to="/auth">Entrar no sistema <ArrowRight aria-hidden="true" className="ml-3" /></Link>
          </Button>
        </div>
      </section>

      <section aria-label="Operações" className="shrink-0 border-b border-border bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-border px-3 sm:px-8">
          {[
            { icon: Package, label: "Encomendas" },
            { icon: MapPinned, label: "Rotas" },
            { icon: BarChart3, label: "Histórico e relatórios" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center justify-center gap-2 py-3 text-center sm:flex-row sm:gap-4 sm:px-4 sm:py-4">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-success sm:size-6" strokeWidth={1.7} />
              <span className="text-[11px] font-semibold leading-tight text-card-foreground sm:text-base">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <footer className="mx-auto flex w-full shrink-0 max-w-6xl flex-wrap items-center justify-center gap-2 px-5 py-3 text-[11px] text-muted-foreground sm:px-8">
        <span>Developed by VS Value Service</span>
      </footer>
    </main>
  );
}
