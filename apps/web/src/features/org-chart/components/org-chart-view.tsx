"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { ArrowLeftIcon, NetworkIcon } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorBanner } from "@/components/patterns/error-banner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CompanyDocument } from "@/features/companies/graphql/companies.graphql";
import { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";
import { EmployeeDetailsSheet } from "./employee-details-sheet";
import { OrgChartCanvas } from "./org-chart-canvas";

interface OrgChartViewProps {
  companyId: string;
}

export function OrgChartView({ companyId }: OrgChartViewProps) {
  const companyQuery = useQuery(CompanyDocument, { variables: { id: companyId } });
  const employeesQuery = useQuery(EmployeesDocument, {
    variables: { companyId },
  });
  const company = companyQuery.data?.company;
  const employees = employeesQuery.data?.employees ?? [];
  const loading = companyQuery.loading || employeesQuery.loading;
  const error = companyQuery.error ?? employeesQuery.error;

  return (
    <AppShell
      activePath={`/companies/${companyId}`}
      companyName={company?.name ?? "Carregando empresa"}
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" className="-ml-2 w-fit">
            <Link href={`/companies/${companyId}`}>
              <ArrowLeftIcon />
              Colaboradores
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/companies/${companyId}`}>Gerenciar cadastros</Link>
          </Button>
        </div>

        <PageHeader
          eyebrow="Empresa"
          title={company ? `Organograma de ${company.name}` : "Organograma"}
          description="Explore a estrutura, selecione pessoas e atualize seus gestores."
        />

        {error && <ErrorBanner message={firstGraphQLError(error)} />}

        {error ? null : loading ? (
          <Skeleton className="h-[calc(100dvh-17rem)] min-h-[560px] rounded-2xl" />
        ) : employees.length === 0 ? (
          <EmptyState
            icon={NetworkIcon}
            title="Nenhum colaborador no organograma"
            description="Cadastre colaboradores para começar a estruturar a empresa."
          />
        ) : (
          <OrgChartCanvas employees={employees} />
        )}
      </div>

      <EmployeeDetailsSheet companyId={companyId} employees={employees} />
    </AppShell>
  );
}
