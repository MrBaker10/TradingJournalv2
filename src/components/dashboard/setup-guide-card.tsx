import { Check, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  nextSetupGuideState,
  type SetupGuideView,
  type SetupStep,
  type SetupStepKey,
} from "@/domain/setup-guide";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { SetupGuideCompletion } from "./setup-guide-completion";
import { SetupGuideHide } from "./setup-guide-hide";
import { SetupGuideQuestion } from "./setup-guide-question";

// Where each step is done. Step order and required/optional come from the
// domain rules; the wording is dashboard.setupGuide.steps.<key>.
const STEP_HREFS: Record<SetupStepKey, string> = {
  account: "/settings#accounts",
  propFirm: "/prop-firms",
  strategy: "/strategies",
  checklist: "/settings#checklist",
  entry: "/journal/new",
};

/**
 * The setup guide at the top of the dashboard (Design.md §3.2): the question,
 * then the step list, then its completion once. It explains where things are and never comments on
 * results. The page renders it only when the rules show something.
 */
export function SetupGuideCard({
  view,
}: {
  view: Exclude<SetupGuideView, { kind: "hidden" }>;
}) {
  const t = useTranslations("dashboard.setupGuide");
  const card = (
    <section
      aria-labelledby="setup-guide-heading"
      className="flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-center gap-3">
        <h2
          id="setup-guide-heading"
          className="text-[11px] text-muted-foreground uppercase tracking-wider"
        >
          {t("heading")}
        </h2>
        {nextSetupGuideState(view, "hide") !== null && <SetupGuideHide />}
      </div>
      {view.kind === "question" ? (
        <>
          <p className="font-medium">{t("question")}</p>
          <SetupGuideQuestion />
        </>
      ) : (
        // The completion is the same list with every required step ticked,
        // shown while the sweep plays.
        <ol className="flex flex-col">
          {view.steps.map((step) => (
            <SetupStepRow key={step.key} step={step} />
          ))}
        </ol>
      )}
    </section>
  );
  // The card brings its own space below, so the completion can fold it away
  // together with the gap.
  if (view.kind === "completion")
    return <SetupGuideCompletion>{card}</SetupGuideCompletion>;
  return <div className="pb-6">{card}</div>;
}

function SetupStepRow({ step }: { step: SetupStep }) {
  const t = useTranslations("dashboard.setupGuide");
  return (
    <li>
      <Link
        href={STEP_HREFS[step.key]}
        className="group flex min-h-10 items-center gap-2.5 rounded-md px-1.5 py-1 text-sm outline-none transition-colors duration-150 hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50 lg:min-h-8"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150",
            step.done
              ? "border-foreground bg-foreground text-background"
              : "border-input",
          )}
        >
          {step.done && <Check className="size-3" strokeWidth={3} />}
        </span>
        <span>{t(`steps.${step.key}`)}</span>
        <span className="sr-only">
          {step.done ? t("stepDone") : t("stepOpen")}
        </span>{" "}
        <span className="ml-auto text-muted-foreground text-xs">
          {step.required ? t("required") : t("optional")}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-3.5 text-muted-foreground transition-[translate] duration-150 group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  );
}
