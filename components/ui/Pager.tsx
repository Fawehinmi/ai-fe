import { Button } from "./Button";

interface PagerProps {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
}

/** What is showing, and the way to the next page. The buttons only appear when there is more than one page. */
export function Pager({ page, pageSize, total, onPage }: PagerProps) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  return (
    <div className="mt-4 flex min-h-8 items-center justify-between gap-3 text-sm text-muted-foreground">
      <span className="tabular-nums">
        {last > 1 ? `${from} to ${Math.min(page * pageSize, total)} of ${total}` : `${total} in total`}
      </span>
      {last > 1 && (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Previous
          </Button>
          <Button size="sm" variant="secondary" disabled={page >= last} onClick={() => onPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
