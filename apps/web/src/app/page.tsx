import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold text-primary">Organograma</h1>

        <p className="max-w-md text-muted-foreground">
          Gestão de empresas, colaboradores e hierarquias.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button size="lg">Primário</Button>

        <Button size="lg" variant="secondary">
          Secundário
        </Button>
      </div>
    </main>
  );
}
