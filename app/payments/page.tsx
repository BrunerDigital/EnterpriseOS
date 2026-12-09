import { AppShell } from "@/components/app/app-shell";
import { WalletPreview } from "@/components/app/wallet-preview";
import { ModulePage } from "@/components/app/module-page";
import { modules } from "@/lib/demo-data";
import { requireBillingAccess } from "@/lib/auth/guards";

export default async function Page() {
  await requireBillingAccess();

  return (
    <AppShell>
      <ModulePage module={modules.payments} overview={<WalletPreview module={modules.payments} />} />
    </AppShell>
  );
}
