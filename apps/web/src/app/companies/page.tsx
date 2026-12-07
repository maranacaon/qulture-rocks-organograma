import { AppShell } from "@/components/layout/app-shell";
import { CompaniesView } from "@/features/companies/components/companies-view";

export default function CompaniesPage() {
  return (
    <AppShell activePath="/companies">
      <CompaniesView />
    </AppShell>
  );
}
