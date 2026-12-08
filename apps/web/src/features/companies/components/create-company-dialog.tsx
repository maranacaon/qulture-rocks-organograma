"use client";

import * as React from "react";
import { useMutation } from "@apollo/client/react";
import { PlusIcon } from "lucide-react";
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
import { ErrorBanner } from "@/components/patterns/error-banner";
import {
  CompaniesDocument,
  CreateCompanyDocument,
} from "@/features/companies/graphql/companies.graphql";
import { firstGraphQLError } from "@/lib/graphql/errors";

export function CreateCompanyDialog() {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [createCompany, { loading }] = useMutation(CreateCompanyDocument, {
    refetchQueries: [{ query: CompaniesDocument }],
    awaitRefetchQueries: true,
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await createCompany({ variables: { input: { name } } });
      setName("");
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
          Nova empresa
        </Button>
      </DialogTrigger>

      <DialogContent>
        <form className="grid gap-4" onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Cadastrar empresa</DialogTitle>

            <DialogDescription>
              Crie uma empresa para começar a organizar os colaboradores.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <label htmlFor="company-name" className="text-sm font-medium">
              Nome da empresa
            </label>

            <Input
              id="company-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Acme Corp"
              maxLength={120}
              autoFocus
              required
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

            <Button type="submit" disabled={loading || name.trim().length === 0}>
              {loading ? "Salvando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
