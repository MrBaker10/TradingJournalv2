"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import {
  markDashboardSeen,
  markStreakMilestoneSeen,
} from "@/actions/dashboard";
import { TermInfo } from "@/components/terms/term-info";
import { StreakOrb } from "./streak-orb";

interface StreakPanelProps {
  currentStreak: number;
  longestStreak: number;
  /** A trade was logged since the dashboard was last opened. */
  bumpStreak: boolean;
  /** The streak milestone that is due, or null when none is. */
  milestone: number | null;
}

/**
 * The orb and what it stands for. A logged trade since the last visit or a
 * due milestone is a process moment: the orb gathers once and the milestone
 * is named in a line, never a modal or a celebration. Nothing here mentions
 * money; the streak counts logged days.
 *
 * Both are spent after they have rendered, not while the page is built: a GET
 * that writes would spend them even when the response never reached anyone.
 * No revalidate afterwards either, which would re-render the orb mid-moment.
 */
export function StreakPanel({
  currentStreak,
  longestStreak,
  bumpStreak,
  milestone,
}: StreakPanelProps) {
  const spent = useRef(false);
  const t = useTranslations("dashboard.streak");

  useEffect(() => {
    if (spent.current) return;
    spent.current = true;
    if (bumpStreak) void markDashboardSeen();
    if (milestone !== null) void markStreakMilestoneSeen();
  }, [bumpStreak, milestone]);

  return (
    <div className="flex flex-col items-center">
      <StreakOrb
        streak={currentStreak}
        longest={longestStreak}
        moment={bumpStreak || milestone !== null}
      />
      {/* The orb's own label sits under the pointer, so the streak's info
          icon goes beside the line under it. */}
      <div className="mt-2 flex items-center gap-1.5 text-muted-foreground text-xs">
        {t("longest", { count: longestStreak })}
        <TermInfo term="streak" />
      </div>
      {milestone !== null && (
        <p
          aria-live="polite"
          className="mt-3 flex flex-col gap-0.5 text-center"
        >
          <span className="text-process text-sm">
            {t("milestone", { count: milestone })}
          </span>
          <span className="text-muted-foreground text-xs">
            {t("milestoneNote", { count: milestone })}
          </span>
        </p>
      )}
    </div>
  );
}
