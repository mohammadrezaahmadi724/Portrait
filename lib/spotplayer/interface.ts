/** نیازمند بررسی — مستند رسمی SpotPlayer قبل از پیاده‌سازی */
export type SpotplayerLicenseInput = {
  courseProductId: string;
  orderItemId: string;
  buyerEmail?: string;
};

export interface SpotplayerAdapter {
  enabled: boolean;
  issueLicense(input: SpotplayerLicenseInput): Promise<{ ok: boolean; externalRef?: string; error?: string }>;
}

export const spotplayerAdapterStub: SpotplayerAdapter = {
  enabled: false,
  async issueLicense() {
    return { ok: false, error: "نیازمند بررسی" };
  },
};