import {
  BadgeCheckIcon,
  CrownIcon,
  MailIcon,
  NetworkIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { DocumentType } from "@/generated/graphql";
import { EmployeesDocument } from "@/features/employees/graphql/employees.graphql";
import { DeactivateEmployeeDialog } from "./deactivate-employee-dialog";

interface EmployeeListProps {
  companyId: string;
  employees: DocumentType<typeof EmployeesDocument>["employees"];
  employeeNameById: Map<string, string>;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function EmployeeList({
  companyId,
  employees,
  employeeNameById,
}: EmployeeListProps) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="hidden grid-cols-[minmax(14rem,1.3fr)_minmax(12rem,1fr)_minmax(9rem,.7fr)_auto] gap-4 border-b bg-muted/40 px-5 py-3 text-xs font-semibold text-muted-foreground md:grid">
        <span>Colaborador</span>
        <span>E-mail</span>
        <span>Gestor</span>
        <span className="sr-only">Ações</span>
      </div>

      <div className="divide-y">
        {employees.map((employee) => (
          <div
            key={employee.id}
            className="grid gap-3 px-4 py-4 transition-colors hover:bg-muted/25 md:grid-cols-[minmax(14rem,1.3fr)_minmax(12rem,1fr)_minmax(9rem,.7fr)_auto] md:items-center md:gap-4 md:px-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Avatar size="lg">
                <AvatarImage src={employee.picture ?? undefined} alt="" />

                <AvatarFallback className="bg-primary-soft text-primary">
                  {initials(employee.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{employee.name}</p>

                  {employee.managerId === null && (
                    <BadgeCheckIcon
                      className="size-4 shrink-0 text-secondary-foreground"
                      aria-label="Sem gestor"
                    />
                  )}
                </div>

                <Badge variant="secondary" className="mt-1 md:hidden">
                  Ativo
                </Badge>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
              <MailIcon className="size-3.5 shrink-0" />
              <span className="truncate">{employee.email}</span>
            </div>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              {employee.managerId ? (
                <>
                  <CrownIcon className="size-3.5 shrink-0 text-primary" />
                  <span className="truncate">
                    {employeeNameById.get(employee.managerId) ?? "Gestor"}
                  </span>
                </>
              ) : (
                <>
                  <NetworkIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">Sem gestor</span>
                </>
              )}
            </div>

            <DeactivateEmployeeDialog
              companyId={companyId}
              employee={employee}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}
