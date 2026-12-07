"use client";

import {
  Building2Icon,
  CheckIcon,
  CircleAlertIcon,
  MailIcon,
  NetworkIcon,
  PaletteIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/patterns/metric-card";
import { EmptyState } from "@/components/patterns/empty-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function DesignSystemPage() {
  return (
    <AppShell
      activePath="/design-system"
      companyName="Qulture Rocks Demo"
      companyCategory="Diagnóstico organizacional"
      navItems={[
        { href: "/companies", label: "Empresas", icon: Building2Icon },
        { href: "/employees", label: "Colaboradores", icon: UsersIcon },
        { href: "/org-chart", label: "Organograma", icon: NetworkIcon },
        { href: "/design-system", label: "Design system", icon: PaletteIcon },
      ]}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <PageHeader
          eyebrow="Fundação visual"
          title="Design system"
          description="Componentes reutilizáveis baseados na identidade Qulture Rocks."
          actions={
            <>
              <Button variant="outline">Documentação</Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <PlusIcon />
                    Novo exemplo
                  </Button>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Componente de referência</DialogTitle>
                    <DialogDescription>
                      Os diálogos seguem o mesmo raio, cor de borda e hierarquia
                      tipográfica dos cards.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="grid gap-2">
                    <span className="text-xs font-medium">Nome</span>
                    <Input placeholder="Digite um nome" autoFocus />
                  </div>
                </DialogContent>
              </Dialog>
            </>
          }
        />

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Empresas cadastradas"
            value="12"
            icon={Building2Icon}
            hint={<Badge variant="secondary">+2 neste mês</Badge>}
          />

          <MetricCard
            label="Colaboradores ativos"
            value="248"
            icon={UsersIcon}
            tone="secondary"
            hint={<><span className="text-secondary-foreground">96%</span> dos cadastros</>}
          />

          <MetricCard
            label="Pessoas sem gestor"
            value="7"
            icon={CircleAlertIcon}
            tone="primary"
            hint="Aguardando definição"
          />

          <MetricCard
            label="Estrutura saudável"
            value="92%"
            icon={CheckIcon}
            tone="neutral"
            hint={<><SparklesIcon className="size-3.5 text-primary" /> Atualizada hoje</>}
          />
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Campos e filtros</CardTitle>

              <CardDescription>
                Entradas com foco visível, ícones opcionais e espaçamento consistente.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Nome
                </label>

                <Input id="name" placeholder="Digite o nome" />

                <p className="text-xs text-muted-foreground">
                  O nome ficará visível no organograma.
                </p>
              </div>

              <div className="grid content-start gap-2">
                <label htmlFor="email" className="text-sm font-medium m-0">
                  E-mail
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute top-0 left-0 flex h-8 items-center pl-3">
                    <MailIcon className="size-4 text-muted-foreground" />
                  </span>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nome@empresa.com"
                    className="pl-9"
                  />
                </div>

              </div>
              <div className="grid gap-2 sm:col-span-2">
                <span className="text-sm font-medium">Empresa</span>

                <Select defaultValue="qulture">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="qulture">Qulture Rocks Demo</SelectItem>
                    <SelectItem value="acme">Acme Corp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ações e estados</CardTitle>

              <CardDescription>
                Cor primária para ações centrais e azul para apoio.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-3">
              <Button>Primário</Button>
              <Button variant="outline">Contornado</Button>
              <Button variant="secondary">Secundário</Button>
              <Button variant="soft">Suave</Button>
              <Button variant="ghost">Discreto</Button>
              <Button variant="destructive">Exclusão</Button>
              <Button disabled>Desativado</Button>

              <div className="flex w-full flex-wrap gap-2 pt-2">
                <Badge>Principal</Badge>
                <Badge variant="secondary">Informativo</Badge>
                <Badge variant="outline">Neutro</Badge>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
          <Card>
            <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Colaboradores em destaque</CardTitle>
                <CardDescription>
                  Avatares, badges e ações em um card reutilizável.
                </CardDescription>
              </div>

              <div className="relative mt-3 sm:mt-0">
                <span className="pointer-events-none absolute top-0 left-0 flex h-8 items-center pl-3">
                  <SearchIcon className="size-4 text-muted-foreground" />
                </span>
                <Input className="pl-9 sm:w-56" placeholder="Buscar colaborador" />
              </div>
            </CardHeader>

            <CardContent className="grid gap-3 sm:grid-cols-2">
              {[
                ["Helena Duarte", "CEO", "HD"],
                ["Rafael Costa", "Desenvolvimento", "RC"],
                ["Marina Teixeira", "Produto", "MT"],
                ["Carlos Ribeiro", "Operações", "CR"],
              ].map(([name, role, initials], index) => (
                <div
                  key={name}
                  className="flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/40"
                >
                  <Avatar size="lg">
                    <AvatarFallback
                      className={
                        index % 2
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-primary-soft text-primary"
                      }
                    >
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {role}
                    </p>
                  </div>

                  <Badge variant="secondary">Ativo</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Carregamento</CardTitle>

              <CardDescription>
                Skeleton preservando o formato do conteúdo final.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />

                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              </div>

              <Skeleton className="h-24 w-full rounded-xl" />

              <div className="flex gap-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
            </CardContent>
          </Card>
        </section>

        <EmptyState
          icon={NetworkIcon}
          title="Nenhum organograma cadastrado"
          description="Cadastre colaboradores e defina seus gestores para visualizar a estrutura da empresa."
        />
      </div>
    </AppShell>
  );
}
