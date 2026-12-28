import { useEffect, useMemo, useState } from "react";
import { useStats } from "../hooks/use-stats";
import { useTrackers } from "../hooks/use-trackers";
import type { TrackerColor } from "../types/tracker.types";

interface ContributionHeatmapProps {
  trackerId: string;
  year?: number;
}

const colorClasses: Record<TrackerColor, string[]> = {
  blue: [
    "bg-zinc-800",
    "bg-blue-950",
    "bg-blue-800",
    "bg-blue-600",
    "bg-blue-400",
  ],
  orange: [
    "bg-zinc-800",
    "bg-orange-950",
    "bg-orange-800",
    "bg-orange-600",
    "bg-orange-400",
  ],
  green: [
    "bg-zinc-800",
    "bg-green-950",
    "bg-green-800",
    "bg-green-600",
    "bg-green-400",
  ],
  purple: [
    "bg-zinc-800",
    "bg-purple-950",
    "bg-purple-800",
    "bg-purple-600",
    "bg-purple-400",
  ],
  pink: [
    "bg-zinc-800",
    "bg-pink-950",
    "bg-pink-800",
    "bg-pink-600",
    "bg-pink-400",
  ],
};

const getLevelClass = (level: number, color: TrackerColor) => {
  const classes = colorClasses[color] ?? colorClasses.blue;
  return classes[Math.min(Math.max(level, 0), 4)];
};

const getTodayString = () => {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

const ContributionHeatmap = ({
  trackerId,
  year = new Date().getFullYear(),
}: ContributionHeatmapProps) => {
  const { stats, isLoading } = useStats(trackerId, year);
  const { trackers } = useTrackers();

  const [todayString, setTodayString] = useState(getTodayString);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleMidnightUpdate = () => {
      const now = new Date();

      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );

      timeoutId = setTimeout(
        () => {
          setTodayString(getTodayString());
          scheduleMidnightUpdate();
        },
        nextMidnight.getTime() - now.getTime() + 100,
      );
    };

    scheduleMidnightUpdate();

    return () => clearTimeout(timeoutId);
  }, []);

  const selectedTracker = trackers.find((tracker) => tracker._id === trackerId);

  const trackerColor: TrackerColor = selectedTracker?.color ?? "blue";

  const weeks = useMemo(() => {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year, 11, 31));

    start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));

    const result: string[][] = [];

    for (
      const date = new Date(start);
      date <= end;
      date.setUTCDate(date.getUTCDate() + 7)
    ) {
      const week: string[] = [];

      for (let day = 0; day < 7; day++) {
        const current = new Date(date);
        current.setUTCDate(current.getUTCDate() + day);
        week.push(current.toISOString().slice(0, 10));
      }

      result.push(week);
    }

    return result;
  }, [year]);

  const contributionMap = useMemo(
    () =>
      new Map(
        stats?.contributions.map((item) => [item.date, item.level]) ?? [],
      ),
    [stats],
  );

  const monthLabels = weeks.map((week, index) => {
    const firstDate = new Date(`${week[0]}T00:00:00Z`);
    const month = firstDate.getUTCMonth();

    if (
      index === 0 ||
      month !== new Date(`${weeks[index - 1]?.[0]}T00:00:00Z`).getUTCMonth()
    ) {
      return {
        index,
        label: firstDate.toLocaleString("en", {
          month: "short",
          timeZone: "UTC",
        }),
      };
    }

    return null;
  });

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-zinc-900" />;
  }

  return (
    <section className="w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] p-3 sm:p-4">
      <div className="mb-5">
        <h3 className="font-semibold text-zinc-100">
          {stats?.totalContributions ?? 0} contributions
        </h3>
        <p className="mt-1 text-xs text-zinc-500">{year}</p>
      </div>

      {/* Compact full-year heatmap */}
      <div className="w-full">
        <div className="flex w-full max-w-[760px] mr-auto gap-1">
          <div className="flex w-7 shrink-0 flex-col gap-[3px] pt-6 text-[9px] text-zinc-500 sm:text-[11px]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span
                key={day}
                className="flex h-[9px] items-center sm:h-[9px] sm:text-[8px]"
              >
                {day}
              </span>
            ))}
          </div>

          <div
            className="grid min-w-0 flex-1 gap-x-[2px]"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            }}
          >
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex min-w-0 flex-col gap-[3px]">
                <span className="h-6 whitespace-nowrap text-[7px] text-zinc-500 sm:text-[9px]">
                  {monthLabels.find((item) => item?.index === weekIndex)
                    ?.label ?? ""}
                </span>

                {week.map((date) => {
                  const isCurrentYear = date.startsWith(String(year));
                  const isFuture = date > todayString;
                  const level = contributionMap.get(date) ?? 0;

                  if (!isCurrentYear || isFuture) {
                    return <div key={date} className="aspect-square w-full" />;
                  }

                  return (
                    <div
                      key={date}
                      title={`${date}: ${level > 0 ? "Completed" : "No activity"}`}
                      className={`aspect-square w-full rounded-[2px] ${getLevelClass(
                        level,
                        trackerColor,
                      )}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex items-center justify-end gap-2 text-[10px] text-zinc-500 sm:text-xs">
        Less
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-[10px] w-[10px] rounded-[2px] sm:h-[11px] sm:w-[11px] ${getLevelClass(
              level,
              trackerColor,
            )}`}
          />
        ))}
        More
      </div>
    </section>
  );
};

export default ContributionHeatmap;
