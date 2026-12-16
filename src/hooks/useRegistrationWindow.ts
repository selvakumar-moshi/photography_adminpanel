import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { authService } from "../services/authService";
import type { RegistrationWindow } from "../services/types";

/**
 * Contestant registration/login period, read from the backend (Admin → Settings is the only source of the dates).
 * `period` stays null while loading or if it could not be read; the backend enforces the period either way.
 */
export const useRegistrationWindow = () => {
  const [period, setPeriod] = useState<RegistrationWindow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getRegistrationWindow()
      .then((w) => active && setPeriod(w))
      .catch(() => undefined)
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { period, loading, isClosed: period != null && period.status !== "Open" };
};

const fmt = (d?: string | null) => (d ? dayjs(d).format("D MMM YYYY") : null);

/** One line about the configured dates, e.g. "Registration opens on 1 May 2027." */
export const describeRegistrationPeriod = (p: RegistrationWindow): string | null => {
  const start = fmt(p.startDate);
  const closing = fmt(p.closingDate);
  if (p.status === "NotStarted" && start)
    return closing ? `Registration opens on ${start} and closes on ${closing}.` : `Registration opens on ${start}.`;
  if (p.status === "Closed" && closing) return `Registration closed on ${closing}.`;
  return null;
};
