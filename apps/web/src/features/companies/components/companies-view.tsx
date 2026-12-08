"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import {
  ArrowRightIcon,
  Building2Icon,
  CalendarDaysIcon,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/patterns/metric-card";
import { ErrorBanner } from "@/components/patterns/error-banner";
import { EmptyState } from "@/components/patterns/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CompaniesDocument } from "@/features/companies/graphql/companies.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";
import { CreateCompanyDialog } from "./create-company-dialog";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function CompaniesView() {
  const { data, loading, error } = useQuery(CompaniesDocument);
  const companies = data?.companies ?? [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-7">
      <PageHeader
        eyebrow="Administração"
        title="Empresas"
        description="Cadastre empresas e acesse seus colaboradores e estruturas organizacionais."
        actions={<CreateCompanyDialog />}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Empresas cadastradas"
          value={loading ? "—" : companies.length}
          icon={Building2Icon}
          hint="No ambiente atual"
        />
      </section>

      {error && <ErrorBanner message={firstGraphQLError(error)} />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2Icon}
          title="Nenhuma empresa cadastrada"
          description="Cadastre a primeira empresa para começar a organizar seus colaboradores."
        />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <Link
              key={company.id}
              href={`/companies/${company.id}`}
              className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/20 group-hover:shadow-card-hover">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Building2Icon className="size-5" />
                    </span>

                    <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>

                  <CardTitle className="mt-3">{company.name}</CardTitle>

                  <CardDescription className="flex items-center gap-1.5">
                    <CalendarDaysIcon className="size-3.5" />
                    Criada em {dateFormatter.format(new Date(company.createdAt))}
                  </CardDescription>

                  <Badge variant="secondary" className="mt-2">
                    Organização ativa
                  </Badge>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
