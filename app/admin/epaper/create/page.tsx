import { redirect } from "next/navigation";
import { verifyEpaperAdmin } from "@/lib/admin-auth";
import CreateEpaperForm from "./CreateEpaperForm";

export const dynamic = "force-dynamic";

export default async function CreateEpaperPage() {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) {
    redirect("/admin/login");
  }

  return <CreateEpaperForm />;
}