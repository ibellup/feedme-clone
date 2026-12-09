
/**
 * Wide: header across the top, body on the left, a sticky export panel on the
 * right. Narrow: header, export, body stacked in that order (DOM order).
 */
export function ResultLayout({
  header,
  aside,
  body,
  busy,
}: {
  header: React.ReactNode;
  aside: React.ReactNode;
  body: React.ReactNode;
  busy?: boolean;
}) {
  return (
    <div
      aria-busy={busy || undefined}
      className="mt-6 grid grid-cols-1 items-start gap-5 min-[860px]:grid-cols-[minmax(0,1fr)_300px] *:min-w-0"
    >
      {header}
      <div className="min-[860px]:sticky min-[860px]:top-4 min-[860px]:col-start-2 min-[860px]:row-start-2">
        {aside}
      </div>
      <div className="min-[860px]:col-start-1 min-[860px]:row-start-2">{body}</div>
    </div>
  );
}
