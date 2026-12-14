import type { Metadata } from "next";
import AdminLayoutWrapper from "@/components/admin/AdminLayoutWrapper";

export const metadata: Metadata = {
  title: "Admin Portal | Brick Technologies Private Limited",
  description:
    "Enterprise Real Estate Administration & Asset Management Platform for Brick Technologies Private Limited.",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayoutWrapper>{children}</AdminLayoutWrapper>;
}
