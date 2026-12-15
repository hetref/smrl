import { setTimeout as delay } from "node:timers/promises";

function isConnectionFailure(error) {
  return (
    ["P1001", "P1002", "P1017", "P2024", "ETIMEDOUT", "ECONNRESET"].includes(error?.code) ||
    /connection terminated (due to connection timeout|unexpectedly)|timeout exceeded when trying to connect/i.test(
      error?.message ?? ""
    )
  );
}

// Only replay read-only queries. Never turn an outage into zero dashboard metrics.
export async function readDashboard(load) {
  try {
    return await load();
  } catch (error) {
    if (!isConnectionFailure(error)) throw error;
  }

  await delay(300);
  try {
    return await load();
  } catch (error) {
    if (!isConnectionFailure(error)) throw error;
    console.error("Dashboard database connection failed after retry", error.code ?? error.name);
    return null;
  }
}
