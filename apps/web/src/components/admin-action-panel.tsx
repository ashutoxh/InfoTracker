"use client";

import { useState } from "react";

type ActionConfig = {
  label: string;
  endpoint: string;
  payload: Record<string, string>;
};

export function AdminActionPanel({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ActionConfig[];
}) {
  const [lastResponse, setLastResponse] = useState<string>("No action submitted yet.");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function runAction(action: ActionConfig) {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(action.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(action.payload),
      });

      const rawBody = await response.text();
      let parsedBody: unknown = rawBody;

      if (rawBody) {
        try {
          parsedBody = JSON.parse(rawBody);
        } catch {
          parsedBody = rawBody;
        }
      }

      const serializedBody =
        typeof parsedBody === "string"
          ? parsedBody
          : JSON.stringify(parsedBody ?? { ok: response.ok }, null, 2);

      setLastResponse(serializedBody || `HTTP ${response.status}`);

      if (!response.ok) {
        setError(`Request failed with status ${response.status}.`);
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Request failed before a response was received.",
      );
      setLastResponse("No response body available.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Admin actions</p>
          <h2>{title}</h2>
        </div>
        <p>{description}</p>
      </div>
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="button-row">
        {actions.length === 0 ? (
          <p className="subtle-text">No action targets are available in the current dataset.</p>
        ) : (
          actions.map((action) => (
            <button
              key={action.label}
              className="action-button"
              type="button"
              onClick={() => runAction(action)}
              disabled={isLoading}
            >
              {isLoading ? "Working..." : action.label}
            </button>
          ))
        )}
      </div>
      <pre className="json-panel">{lastResponse}</pre>
    </section>
  );
}
