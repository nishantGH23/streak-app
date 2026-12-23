import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toString } from "hast-util-to-string";
import { Coffee, Moon, Sunrise } from "lucide-react";

const colors = {
  EASY: "bg-emerald-400/10 text-emerald-300",
  MEDIUM: "bg-amber-400/10 text-amber-300",
  HARD: "bg-rose-400/10 text-rose-300",
};

function TimeBlock({ time, activity }: { time: string; activity: string }) {
  const level = activity.match(/\b(EASY|MEDIUM|HARD)\b[)\]]?\s*$/)?.[1] as keyof typeof colors | undefined;
  const title = level ? activity.replace(/\s*[-–—·(\[]?\s*\b(EASY|MEDIUM|HARD)\b[)\]]?\s*$/, "") : activity;
  const rest = !level && /\b(break|rest|lunch|dinner|breakfast|wind.down)\b/i.test(title);
  return (
    <li className="relative grid gap-1 py-4 pl-7 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <span aria-hidden className="absolute left-2 top-0 h-full w-px bg-slate-700" />
      <span aria-hidden className={`absolute left-1 top-[1.4rem] size-[9px] rounded-full ring-4 ring-[#101a2c] ${rest ? "bg-teal-300" : "bg-sky-400"}`} />
      <span className="text-sm font-medium leading-6 tabular-nums text-slate-300">{time}</span>
      <div className="flex min-w-0 flex-wrap items-start gap-2">
        <span className={`flex flex-1 basis-32 gap-2 text-base leading-6 ${rest ? "text-teal-200" : "font-medium text-slate-50"}`}>
          {rest && <Coffee aria-hidden className="mt-1 size-4 shrink-0" />}
          {title || activity}
        </span>
        {level && <span className={`rounded-md px-2 py-1 text-[10px] font-bold tracking-wider ${colors[level]}`}>{level}</span>}
      </div>
    </li>
  );
}

// Older plans used one plain-text arrow per time block.
function normalizePlan(content: string) {
  return content.trim().replace(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/i, "$1")
    .replace(/(?:^[ \t]*\d{1,2}:\d{2}[^\n]*?→[^\n]+(?:\n|$))+/gm, group => {
      const rows = group.trim().split("\n").map(line => line.replaceAll("|", "\\|").replace("→", "|"));
      return "\nTime | Activity\n--- | ---\n" + rows.join("\n") + "\n\n";
    });
}

export default function ScheduleView({ content }: { content: string }) {
  return (
    <div className="space-y-4 text-sm leading-6 text-slate-300 [overflow-wrap:anywhere] [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5 [&_ol:not(.timeline)]:list-decimal [&_ol:not(.timeline)]:pl-5 [&_h1]:text-xl [&_h3]:font-semibold [&_hr]:hidden">
      <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
        img: () => null,
        a: ({ children }) => <>{children}</>,
        h2: ({ node, children }) => {
          const heading = node && toString(node).replace(/^[🔹🔷]\s*/u, "");
          const Icon = /tonight|evening|night/i.test(heading || "") ? Moon : Sunrise;
          return <h3 className="flex items-center gap-2 pt-2 text-lg text-white">
            <Icon aria-hidden className="size-5 shrink-0 text-sky-300" />{heading || children}
          </h3>;
        },
        table: ({ node, children }) => {
          const body = node?.children.find(n => n.type === "element" && n.tagName === "tbody");
          const rows = body?.type === "element" ? body.children
            .filter(n => n.type === "element" && n.tagName === "tr")
            .map(row => row.type === "element" ? row.children.filter(c => c.type === "element").map(c => toString(c).trim()) : []) : [];
          if (!rows.length || !rows.every(([time, activity]) => /\d/.test(time) && activity)) {
            return <div className="overflow-x-auto"><table className="w-full text-left [&_td]:p-2 [&_th]:p-2 [&_tr]:border-b [&_tr]:border-white/10">{children}</table></div>;
          }
          return <ol className="timeline divide-y divide-white/5 rounded-xl border border-white/10 bg-[#101a2c] px-3 sm:px-5">
            {rows.map(([time, ...cells], i) => <TimeBlock key={i} time={time} activity={cells.filter(Boolean).join(" · ")} />)}
          </ol>;
        },
      }}>{normalizePlan(content)}</Markdown>
    </div>
  );
}
