"use client";

import * as React from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  CrownIcon,
  MailIcon,
  NetworkIcon,
  UsersIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ErrorBanner } from "@/components/patterns/error-banner";
import type { DocumentType } from "@/generated/graphql";
import { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";
import {
  AssignManagerDocument,
  DirectReportsDocument,
  PeersDocument,
  SecondLevelReportsDocument,
} from "@/features/org-chart/graphql/org-chart.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";
import { useOrgChartStore } from "@/features/org-chart/store/org-chart-store";

interface EmployeeDetailsSheetProps {
  companyId: string;
  employees: DocumentType<typeof EmployeesDocument>["employees"];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function PeopleList({
  title,
  icon: Icon,
  employees,
}: {
  title: string;
  icon: typeof UsersIcon;
  employees: Array<{ id: string; name: string; picture?: string | null }>;
}) {
  return (
    <section className="rounded-xl border p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" />
        {title}
        <Badge variant="secondary">{employees.length}</Badge>
      </h3>

      {employees.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Nenhuma pessoa nesta categoria.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {employees.map((employee) => (
            <div key={employee.id} className="flex items-center gap-2.5">
              <Avatar size="sm">
                <AvatarImage src={employee.picture ?? undefined} alt="" />
                <AvatarFallback className="bg-muted text-xs">
                  {initials(employee.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm">{employee.name}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function EmployeeDetailsSheet({
  companyId,
  employees,
}: EmployeeDetailsSheetProps) {
  const selectedEmployeeId = useOrgChartStore(
    (state) => state.selectedEmployeeId,
  );
  const closeDetails = useOrgChartStore((state) => state.closeDetails);
  const employee = employees.find((item) => item.id === selectedEmployeeId);
  const currentManager = employees.find(
    (candidate) => candidate.id === employee?.managerId,
  );
  const [managerSelection, setManagerSelection] = React.useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const skip = !selectedEmployeeId;

  const peers = useQuery(PeersDocument, {
    variables: { employeeId: selectedEmployeeId ?? "" },
    skip,
  });
  const directReports = useQuery(DirectReportsDocument, {
    variables: { employeeId: selectedEmployeeId ?? "" },
    skip,
  });
  const secondLevelReports = useQuery(SecondLevelReportsDocument, {
    variables: { employeeId: selectedEmployeeId ?? "" },
    skip,
  });
  const [assignManager, { loading }] = useMutation(AssignManagerDocument, {
    refetchQueries: [
      { query: EmployeesDocument, variables: { companyId } },
      { query: DirectReportsDocument, variables: { employeeId: selectedEmployeeId ?? "" } },
      { query: PeersDocument, variables: { employeeId: selectedEmployeeId ?? "" } },
      {
        query: SecondLevelReportsDocument,
        variables: { employeeId: selectedEmployeeId ?? "" },
      },
    ],
    awaitRefetchQueries: true,
  });

  const managerId = managerSelection ?? employee?.managerId ?? "none";

  async function submitManager() {
    if (!employee) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const nextManagerId = managerId === "none" ? null : managerId;

    try {
      await assignManager({
        variables: {
          input: { employeeId: employee.id, managerId: nextManagerId },
        },
        optimisticResponse: {
          assignManager: {
            __typename: "Employee",
            id: employee.id,
            managerId: nextManagerId,
          },
        },
      });
      setSuccessMessage(
        nextManagerId
          ? "Gestor atualizado com sucesso."
          : "Colaborador movido para o topo da hierarquia.",
      );
    } catch (error) {
      setErrorMessage(firstGraphQLError(error));
      setManagerSelection(null);
    }
  }

  return (
    <Sheet
      open={Boolean(employee)}
      onOpenChange={(open) => {
        if (!open) {
          setManagerSelection(null);
          setErrorMessage(null);
          setSuccessMessage(null);
          closeDetails();
        }
      }}
    >
      <SheetContent className="w-[min(28rem,100vw)] overflow-y-auto sm:max-w-md">
        {employee && (
          <>
            <SheetHeader className="border-b">
              <div className="flex items-center gap-3 pr-8">
                <Avatar size="lg">
                  <AvatarImage src={employee.picture ?? undefined} alt="" />
                  <AvatarFallback className="bg-primary-soft text-primary">
                    {initials(employee.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <SheetTitle className="truncate">{employee.name}</SheetTitle>
                  <SheetDescription className="flex items-center gap-1.5 truncate">
                    <MailIcon className="size-3.5 shrink-0" />
                    {employee.email}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-5 p-4">
              <section className="rounded-xl border p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <CrownIcon className="size-4 text-primary" />
                  Gestor atual
                </h3>
                <div className="mt-3 flex items-center gap-3">
                  <Avatar size="sm">
                    <AvatarImage
                      src={currentManager?.picture ?? undefined}
                      alt=""
                    />
                    <AvatarFallback className="bg-primary-soft text-xs text-primary">
                      {currentManager ? initials(currentManager.name) : "—"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {currentManager?.name ?? "Sem gestor"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {currentManager
                        ? currentManager.email
                        : "Este colaborador está no topo da hierarquia."}
                    </p>
                  </div>
                </div>
              </section>

              <PeopleList
                title="Pares"
                icon={UsersIcon}
                employees={peers.data?.peers ?? []}
              />
              <PeopleList
                title="Liderados diretos"
                icon={CrownIcon}
                employees={directReports.data?.directReports ?? []}
              />
              <PeopleList
                title="Liderados de segundo nível"
                icon={NetworkIcon}
                employees={secondLevelReports.data?.secondLevelReports ?? []}
              />

              <section className="rounded-xl border p-4">
                <h3 className="text-sm font-semibold">Alterar gestor</h3>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Escolha um novo gestor ou remova a associação atual.
                </p>

                <div className="mt-3 grid gap-3">
                  <Select value={managerId} onValueChange={setManagerSelection}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Sem gestor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem gestor</SelectItem>
                      {employees
                        .filter((candidate) => candidate.id !== employee.id)
                        .map((candidate) => (
                          <SelectItem key={candidate.id} value={candidate.id}>
                            {candidate.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  {errorMessage && (
                    <ErrorBanner
                      message={`Não foi possível alterar o gestor. ${errorMessage}`}
                    />
                  )}

                  {successMessage && (
                    <p
                      role="status"
                      className="rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground"
                    >
                      {successMessage}
                    </p>
                  )}

                  <Button
                    onClick={submitManager}
                    disabled={
                      loading || managerId === (employee.managerId ?? "none")
                    }
                  >
                    {loading ? "Salvando..." : "Salvar alteração"}
                  </Button>
                </div>
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
