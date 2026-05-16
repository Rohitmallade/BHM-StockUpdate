import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminProductsPageContent } from "@/components/AdminProductsPageContent";

export default async function AdminProductsPage() {
  try {
    await requireAdmin();
  } catch {
    redirect("/login");
  }

  return <AdminProductsPageContent />;
}
