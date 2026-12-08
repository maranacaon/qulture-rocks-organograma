"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import {
  ArrowLeftIcon,
  CrownIcon,
  NetworkIcon,
  UsersIcon,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/patterns/empty-state";
import { ErrorBanner } from "@/components/patterns/error-banner";
import { MetricCard } from "@/components/patterns/metric-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CompanyDocument } from "@/features/companies/graphql/companies.graphql";
import { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";
import { CreateEmployeeDialog } from "./create-employee-dialog";
import { EmployeeList } from "./employee-list";

interface CompanyDetailViewProps {
  companyId: string;
}

export function CompanyDetailView({ companyId }: CompanyDetailViewProps) {
  const companyQuery = useQuery(CompanyDocument, { variables: { id: companyId } });
  const employeesQuery = useQuery(EmployeesDocument, {
    variables: { companyId },
  });
  const company = companyQuery.data?.company;
  const employees = employeesQuery.data?.employees ?? [];
  const loading = companyQuery.loading || employeesQuery.loading;
  const error = companyQuery.error ?? employeesQuery.error;

  const withoutManager = employees.filter(
    (employee) => employee.managerId === null,
  ).length;

  const managers = new Set(
    employees.flatMap((employee) =>
      employee.managerId ? [employee.managerId] : [],
    ),
  ).size;

  const managerIds = new Set(
    employees.flatMap((employee) =>
      employee.managerId ? [employee.managerId] : [],
    ),
  );

  const employeeNameById = new Map(
    employees.map((employee) => [employee.id, employee.name]),
  );

  return (
    <AppShell
      activePath={`/companies/${companyId}`}
      companyName={company?.name ?? "Carregando empresa"}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-7">
        <Button asChild variant="ghost" className="-ml-2 w-fit">
          <Link href="/companies">
            <ArrowLeftIcon />
            Todas as empresas
          </Link>
        </Button>

        <PageHeader
          eyebrow="Empresa"
          title={company?.name ?? "Carregando..."}
          description="Gerencie os colaboradores e acompanhe a distribuição da estrutura."
          actions={
            <>
              <Button asChild variant="outline">
                <Link href={`/companies/${companyId}/org-chart`}>
                  <NetworkIcon />
                  Ver organograma
                </Link>
              </Button>
              <CreateEmployeeDialog companyId={companyId} />
            </>
          }
        />

        {error && <ErrorBanner message={firstGraphQLError(error)} />}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : (
          <section className="grid gap-4 sm:grid-cols-3">
            <MetricCard
              label="Colaboradores ativos"
              value={employees.length}
              icon={UsersIcon}
              tone="secondary"
            />

            <MetricCard
              label="Gestores"
              value={managers}
              icon={CrownIcon}
            />

            <MetricCard
              label="Sem gestor"
              value={withoutManager}
              icon={NetworkIcon}
              tone="neutral"
            />
          </section>
        )}

        {error ? null : loading ? (
          <Skeleton className="h-80 rounded-xl" />
        ) : employees.length === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title="Nenhum colaborador cadastrado"
            description="Cadastre o primeiro colaborador desta empresa."
          />
        ) : (
          <EmployeeList
            companyId={companyId}
            employees={employees}
            employeeNameById={employeeNameById}
            managerIds={managerIds}
          />
        )}
      </div>
    </AppShell>
  );
}
