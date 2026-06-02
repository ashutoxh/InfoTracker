import { SourceBadge } from "@/components/source-badge";
import type { AuditValue } from "@/lib/types";

export function FieldWithSources({
  fact,
  label,
  className,
}: {
  fact: AuditValue;
  label?: string;
  className?: string;
}) {
  const inferred =
    fact.inferred || fact.reviewStatus === "pending" ? (
      <span className="inline-flag">{fact.inferred ? "inferred" : "review pending"}</span>
    ) : null;

  if (!label) {
    return (
      <span className={className}>
        <span className="value-inline">{fact.value}</span> <SourceBadge sources={fact.sources} />
        {inferred}
      </span>
    );
  }

  return (
    <div className={`field-row ${className ?? ""}`.trim()}>
      <dt>{label}</dt>
      <dd>
        <span className="value-inline">{fact.value}</span>
        <SourceBadge sources={fact.sources} />
        {inferred}
      </dd>
    </div>
  );
}

