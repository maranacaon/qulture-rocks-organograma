"use client";

import * as React from "react";
import { useMutation } from "@apollo/client/react";
import { Trash2Icon } from "lucide-react";
import { ErrorBanner } from "@/components/patterns/error-banner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DeactivateEmployeeDocument,
  EmployeesDocument,
} from "@/features/employees/graphql/employees.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";

interface DeactivateEmployeeDialogProps {
  companyId: string;
  employee: {
    id: string;
    name: string;
  };
}

export function DeactivateEmployeeDialog({
  companyId,
  employee,
}: DeactivateEmployeeDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [deactivateEmployee, { loading }] = useMutation(
    DeactivateEmployeeDocument,
    {
      refetchQueries: [{ query: EmployeesDocument, variables: { companyId } }],
      awaitRefetchQueries: true,
    },
  );

  async function confirm() {
    setErrorMessage(null);
    try {
      await deactivateEmployee({ variables: { id: employee.id } });
      setOpen(false);
    } catch (error) {
      setErrorMessage(firstGraphQLError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Desativar ${employee.name}`}
        >
          <Trash2Icon />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Desativar colaborador</DialogTitle>

          <DialogDescription>
            {employee.name} deixará de aparecer nas listagens e no organograma.
            Seus liderados diretos ficarão sem gestor. Essa alteração poderá ser
            auditada futuramente.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && <ErrorBanner message={errorMessage} />}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>

          <Button
            variant="destructive"
            disabled={loading}
            onClick={confirm}
          >
            {loading ? "Desativando..." : "Desativar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
