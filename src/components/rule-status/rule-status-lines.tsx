import { useLocale, useTranslations } from "next-intl";
import type { RuleState, RuleStatus } from "@/domain/rule-status";
import { formatCents } from "@/lib/money";
import { formatDecimalString, formatFixed } from "@/lib/numbers";

// The rule status of a linked account's current attempt (Design.md §2,
// semantic tokens). Figures in USD whatever the display currency; the state word
// carries the meaning, colour only repeats it. No glow, nothing celebrates.

const STATE_TONE: Record<RuleState, string> = {
  ok: "text-foreground",
  close: "text-practice-foreground",
  breached: "text-negative",
};

function RuleLine({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono tabular-nums">{children}</dd>
    </div>
  );
}

function SubtleText({ children }: { children: React.ReactNode }) {
  return <span className="font-sans text-muted-foreground">{children}</span>;
}

/**
 * A checked rule's line: the figure the state is about in its tone (the
 * `<figure>` tag of the message), the text around it in `foreground`, then the
 * state word in the same tone.
 */
function JudgedFigure({
  state,
  line,
}: {
  state: RuleState;
  line: (
    figure: (chunks: React.ReactNode) => React.ReactNode,
  ) => React.ReactNode;
}) {
  const t = useTranslations("ruleStatus.states");
  return (
    <span className="text-foreground">
      {line((chunks) => (
        <span className={STATE_TONE[state]}>{chunks}</span>
      ))}
      {state !== "ok" && (
        <span className={`ml-2 font-sans ${STATE_TONE[state]}`}>
          {t(state)}
        </span>
      )}
    </span>
  );
}

function ConsistencyFigure({
  consistency,
}: {
  consistency: RuleStatus["consistency"];
}) {
  const language = useLocale();
  const t = useTranslations("ruleStatus");
  if (consistency.status === "not_set")
    return <SubtleText>{t("notSet")}</SubtleText>;
  if (!consistency.checked) return <SubtleText>{t("noProfitYet")}</SubtleText>;
  return (
    <JudgedFigure
      state={consistency.status}
      line={(figure) =>
        t.rich("consistency", {
          best: formatCents(consistency.bestDayCents, { language }),
          share: formatFixed(consistency.shareTenthsPercent / 10, 1, language),
          total: formatCents(consistency.totalProfitCents, { language }),
          limit: formatDecimalString(consistency.limitPercent, language),
          figure,
        })
      }
    />
  );
}

/** One line per rule, the same on the account's settings and the dashboard card. */
export function RuleStatusLines({ status }: { status: RuleStatus }) {
  const { profitTarget, drawdown, dailyLoss, consistency, minTradingDays } =
    status;
  const language = useLocale();
  const t = useTranslations("ruleStatus");
  return (
    <dl className="flex flex-col gap-1.5">
      <RuleLine label={t("labels.profitTarget")}>
        <span className="text-foreground">
          {t("profitTarget", {
            progress: formatCents(profitTarget.progressCents, {
              signed: true,
              language,
            }),
            target: formatCents(profitTarget.targetCents, { language }),
          })}
        </span>
      </RuleLine>
      <RuleLine label={t("labels.maxDrawdown")}>
        {drawdown.status === "not_checkable" ? (
          <SubtleText>{t("notCheckable")}</SubtleText>
        ) : (
          <JudgedFigure
            state={drawdown.status}
            line={(figure) =>
              t.rich("drawdown", {
                distance: formatCents(drawdown.distanceCents, { language }),
                floor: formatCents(drawdown.floorCents, { language }),
                figure,
              })
            }
          />
        )}
      </RuleLine>
      <RuleLine label={t("labels.dailyLoss")}>
        {dailyLoss.status === "not_set" ? (
          <SubtleText>{t("notSet")}</SubtleText>
        ) : (
          <JudgedFigure
            state={dailyLoss.status}
            line={(figure) =>
              t.rich("dailyLoss", {
                today: formatCents(dailyLoss.todayNetCents, {
                  signed: true,
                  language,
                }),
                distance: formatCents(dailyLoss.distanceCents, { language }),
                limit: formatCents(dailyLoss.limitCents, { language }),
                figure,
              })
            }
          />
        )}
      </RuleLine>
      <RuleLine label={t("labels.consistency")}>
        <ConsistencyFigure consistency={consistency} />
      </RuleLine>
      <RuleLine label={t("labels.minTradingDays")}>
        {minTradingDays.status === "not_set" ? (
          <SubtleText>{t("notSet")}</SubtleText>
        ) : (
          <span className="text-foreground">
            {t("minTradingDays", {
              done: minTradingDays.doneDays,
              required: minTradingDays.requiredDays,
            })}
          </span>
        )}
      </RuleLine>
    </dl>
  );
}
