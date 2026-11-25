import { redirect } from "next/navigation";
import { verifyEpaperAdmin } from "@/lib/admin-auth";
import EpaperEditor from "./EpaperEditor";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EpaperEditorPage({ params }: Props) {
  const auth = await verifyEpaperAdmin();

  if (!auth.authorized) {
    redirect("/admin/login");
  }

  const { id } = await params;

  return <EpaperEditor editionId={id} />;
}