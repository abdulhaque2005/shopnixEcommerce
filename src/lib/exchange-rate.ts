const EXCHANGE_RATE_URL = "https://open.er-api.com/v6/latest/USD";
const CACHE_OPTIONS = { next: { revalidate: 86400 } };

export async function getUsdToInrRate() {
  const response = await fetch(EXCHANGE_RATE_URL, CACHE_OPTIONS);

  if (!response.ok) {
    throw new Error(`The exchange-rate service responded with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("result" in payload) ||
    payload.result !== "success" ||
    !("rates" in payload) ||
    typeof payload.rates !== "object" ||
    payload.rates === null ||
    !("INR" in payload.rates) ||
    typeof payload.rates.INR !== "number" ||
    !Number.isFinite(payload.rates.INR) ||
    payload.rates.INR <= 0
  ) {
    throw new Error("The exchange-rate service returned an invalid USD to INR rate.");
  }

  return payload.rates.INR;
}
