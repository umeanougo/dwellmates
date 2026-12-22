/** Future subscription boundary. No checkout, prices or payment collection. */
export interface Entitlements {
  allows(
    accountId: string,
    capability: "featured-listing" | "advanced-insights",
  ): Promise<boolean>;
}
