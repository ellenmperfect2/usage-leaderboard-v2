export interface LicenseUsageRecord {
  rank: number;
  externalLicenseId: string;
  consumedCredits: number;
  allocatedCredits: number;
  remainingCredits: number;
  pricingUnit: string;
  status: string;
}

interface OrbLicenseRecord {
  external_license_id: string;
  consumed_credits: number;
  allocated_credits: number;
  remaining_credits: number;
  pricing_unit: string;
  status: string;
}

interface OrbApiResponse {
  data: OrbLicenseRecord[];
  pagination_metadata: {
    has_more: boolean;
    next_cursor: string | null;
  };
}

export async function fetchLicenseUsage(): Promise<LicenseUsageRecord[]> {
  const apiKey = process.env.ORB_API_KEY;
  const subscriptionId = process.env.ORB_SUBSCRIPTION_ID;
  const licenseTypeId = process.env.ORB_LICENSE_TYPE_ID;

  if (!apiKey || !subscriptionId || !licenseTypeId) {
    throw new Error(
      "Missing required environment variables: ORB_API_KEY, ORB_SUBSCRIPTION_ID, ORB_LICENSE_TYPE_ID"
    );
  }

  const baseUrl = "https://api.withorb.com/v1/licenses/usage";
  const allRecords: OrbLicenseRecord[] = [];
  let cursor: string | null = null;
  let hasMore = true;

  while (hasMore) {
    const params = new URLSearchParams({
      subscription_id: subscriptionId,
      license_type_id: licenseTypeId,
      group_by: "license",
      limit: "100",
    });

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await fetch(`${baseUrl}?${params.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Orb API error ${response.status}: ${errorText}`
      );
    }

    const json: OrbApiResponse = await response.json();
    allRecords.push(...json.data);

    hasMore = json.pagination_metadata.has_more;
    cursor = json.pagination_metadata.next_cursor;
  }

  // Sort by consumed_credits descending
  allRecords.sort((a, b) => b.consumed_credits - a.consumed_credits);

  return allRecords.map((record, index) => ({
    rank: index + 1,
    externalLicenseId: record.external_license_id,
    consumedCredits: record.consumed_credits,
    allocatedCredits: record.allocated_credits,
    remainingCredits: record.remaining_credits,
    pricingUnit: record.pricing_unit,
    status: record.status,
  }));
}
