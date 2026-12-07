import { CompanyDetailView } from "@/features/employees/components/company-detail-view";

interface CompanyPageProps {
  params: Promise<{ id: string }>;
}

export default async function CompanyPage({ params }: CompanyPageProps) {
  const { id } = await params;

  return <CompanyDetailView companyId={id} />;
}
