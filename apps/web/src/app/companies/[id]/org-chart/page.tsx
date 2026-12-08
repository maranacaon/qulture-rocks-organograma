import { OrgChartView } from "@/features/org-chart/components/org-chart-view";

interface OrgChartPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrgChartPage({ params }: OrgChartPageProps) {
  const { id } = await params;
  return <OrgChartView companyId={id} />;
}
