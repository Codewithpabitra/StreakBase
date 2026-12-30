import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import ContributionHeatmap from "./ContributionHeatmap";
import DailyActivityPanel from "./DailyActivityPanel";
import StatsOverview from "./StatsOverview";
import RecentActivity from "./RecentActivity";

interface TrackerActivityProps {
  trackerId: string;
}

const TrackerActivity = ({ trackerId }: TrackerActivityProps) => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);

  const goToPreviousYear = () => {
    setYear((previous) => previous - 1);
  };

  const goToNextYear = () => {
    setYear((previous) => Math.min(previous + 1, currentYear));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-zinc-200">
          Yearly overview
        </h3>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goToPreviousYear}
            className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
            aria-label="Previous year"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="min-w-12 text-center font-semibold text-zinc-200">
            {year}
          </span>

          <button
            type="button"
            onClick={goToNextYear}
            disabled={year >= currentYear}
            className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:border-zinc-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Next year"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <StatsOverview trackerId={trackerId} year={year} />

      <DailyActivityPanel trackerId={trackerId} />

      <ContributionHeatmap trackerId={trackerId} year={year} />

      <RecentActivity trackerId={trackerId} />
    </div>
  );
};

export default TrackerActivity;