"use client";

import * as React from "react";
import { useMutation } from "@apollo/client/react";
import { PlusIcon } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  CreateEmployeeDocument,
  EmployeesDocument,
} from "@/features/employees/graphql/employees.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";

interface CreateEmployeeDialogProps {
  companyId: string;
}

export function CreateEmployeeDialog({ companyId }: CreateEmployeeDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [picture, setPicture] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [createEmployee, { loading }] = useMutation(CreateEmployeeDocument, {
    refetchQueries: [{ query: EmployeesDocument, variables: { companyId } }],
    awaitRefetchQueries: true,
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await createEmployee({
        variables: {
          input: {
            companyId,
            name,
            email,
            picture: picture.trim() || null,
          },
        },
      });
      setName("");
      setEmail("");
      setPicture("");
      setOpen(false);
    } catch (error) {
      setErrorMessage(firstGraphQLError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          Novo colaborador
        </Button>
      </DialogTrigger>

      <DialogContent>
        <form className="grid gap-4" onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Cadastrar colaborador</DialogTitle>

            <DialogDescription>
              O e-mail precisa ser único nesta empresa.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <label htmlFor="employee-name" className="text-sm font-medium">
              Nome
            </label>

            <Input
              id="employee-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nome completo"
              maxLength={120}
              autoFocus
              required
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="employee-email" className="text-sm font-medium">
              E-mail
            </label>

            <Input
              id="employee-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nome@empresa.com"
              type="email"
              maxLength={254}
              required
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="employee-picture" className="text-sm font-medium">
              URL da foto <span className="font-normal text-muted-foreground">(opcional)</span>
            </label>

            <Input
              id="employee-picture"
              value={picture}
              onChange={(event) => setPicture(event.target.value)}
              placeholder="https://exemplo.com/foto.jpg"
              type="url"
              maxLength={2048}
            />
          </div>

          {errorMessage && <ErrorBanner message={errorMessage} />}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={loading || !name.trim() || !email.trim()}
            >
              {loading ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
