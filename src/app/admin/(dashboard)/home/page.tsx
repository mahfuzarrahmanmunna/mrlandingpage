import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { HomeEditor } from "@/components/admin/HomeEditor";
import { toHomeForm } from "@/components/admin/home-form";
import { PageHeader } from "@/components/admin/ui";
import { getAdminSettings } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/session";

export default function HomeContentPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const admin = await requireAdminPage();
  const settings = await getAdminSettings();
  return (
    <>
      <PageHeader title="Home page" subtitle="Every line of the home page, in the order visitors see it." />
      {admin.role !== "owner" ? <p className="mb-4 text-sm text-danger">Only the owner can save the home page.</p> : null}
      <HomeEditor initial={toHomeForm(settings)} />
    </>
  );
}
