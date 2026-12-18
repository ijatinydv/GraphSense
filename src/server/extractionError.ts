const failures = {
  unclear_origin: [
    422,
    "We could not confirm where the scale starts. Include the zero labels and both axes.",
  ],
  unclear_count: [
    422,
    "We could not count the points or bars. Include both ends of the graph and all category labels.",
  ],
  unsupported_chart: [
    422,
    "Choose one line graph or vertical bar chart with zero-based scales and 2 to 8 values.",
  ],
  unreadable_image: [
    422,
    "We could not read the chart. Try a sharper photo with the full graph in view.",
  ],
  empty_draft: [
    422,
    "The reader returned no values. Try a clearer photo or enter values manually.",
  ],
  missing_key: [503, "Photo reading is not configured. Enter values manually."],
  authentication: [
    503,
    "The photo service could not sign in. Ask the site operator to check the API key.",
  ],
  insufficient_balance: [
    503,
    "The photo service has insufficient credit. Enter values manually.",
  ],
  access_denied: [
    503,
    "The provider denied access. Ask the site operator to check model access.",
  ],
  rate_limit: [
    503,
    "Too many requests. Wait before retrying or enter values manually.",
  ],
  provider_unavailable: [
    503,
    "Photo reading is unavailable. Try again later or enter values manually.",
  ],
  timeout: [504, "Reading took too long. Retry or enter values manually."],
  truncated: [
    502,
    "The reader stopped before finishing. Crop to one chart or enter values manually.",
  ],
  invalid_json: [
    502,
    "The reader returned an unreadable response. Retry or enter values manually.",
  ],
  invalid_schema: [
    502,
    "We could not verify the returned fields. Retry or enter values manually.",
  ],
} as const;

export class ExtractionError extends Error {
  readonly status: number;
  constructor(readonly code: keyof typeof failures) {
    const [status, message] = failures[code];
    super(message);
    this.status = status;
  }
}

export async function providerFailure(response: Response) {
  if (response.status === 401) return new ExtractionError("authentication");
  if (response.status === 429) return new ExtractionError("rate_limit");
  if (response.status === 402)
    return new ExtractionError("insufficient_balance");
  if (response.status === 403) {
    const description = await response.text();
    return new ExtractionError(
      /not enough balance|insufficient (balance|credit)/i.test(description)
        ? "insufficient_balance"
        : "access_denied",
    );
  }
  return new ExtractionError("provider_unavailable");
}
