import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "@xyflow/react/dist/style.css";
import { ApolloProvider } from "@/lib/graphql/apollo-provider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Organograma",
  description: "Gestão de empresas, colaboradores e hierarquias",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ApolloProvider>{children}</ApolloProvider>
      </body>
    </html>
  );
}
