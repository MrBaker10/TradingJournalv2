import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TradeForm } from "@/components/trades/trade-form";
import { buttonVariants } from "@/components/ui/button";
import { listActiveAccountsForSwitcher } from "@/db/queries/accounts";
import { listCommissionRates } from "@/db/queries/commission-rates";
import { listInstruments } from "@/db/queries/instruments";
import { listStrategies } from "@/db/queries/strategies";
import { listConfluenceGroups, listMistakeTags } from "@/db/queries/trades";
import { isDemoUsername } from "@/domain/demo";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { Link } from "@/lib/i18n/navigation";
import { strategyOptions } from "@/lib/trades/strategy-options";

export default async function NewTradePage() {
  const [user, t] = await Promise.all([getCurrentUser(), getTranslations()]);
  const [accounts, instruments, strategies, confluenceGroups, mistakeTags] =
    await Promise.all([
      listActiveAccountsForSwitcher(user.id),
      listInstruments(),
      listStrategies(user.id),
      listConfluenceGroups(),
      listMistakeTags(),
    ]);
  const commissionRates = await listCommissionRates(
    user.id,
    accounts.map((account) => account.id),
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Link
        href="/journal"
        className={buttonVariants({
          variant: "ghost",
          className: "-ml-2.5 h-10 w-fit lg:h-8",
        })}
      >
        <ArrowLeft aria-hidden="true" />
        {t("journal.title")}
      </Link>
      <h1 className="sr-only">{t("tradeForm.logTrade")}</h1>
      <TradeForm
        mode="create"
        instruments={instruments}
        strategies={strategyOptions(strategies, null)}
        accounts={accounts}
        commissionRates={commissionRates}
        confluenceGroups={confluenceGroups}
        mistakeTags={mistakeTags}
        screenshotUploads={!isDemoUsername(user.username)}
      />
    </div>
  );
}
