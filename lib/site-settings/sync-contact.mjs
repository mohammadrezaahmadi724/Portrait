/** آفلاین hash tooling — parity با defaults.ts در test/site-settings-defaults-parity.test.mjs */
export const SITE_CONTACT_DEFAULTS = {
  email: "info@Portraitads.ir",
  address: "ایران قزوین",
  phoneDisplay: "(98) 912 083 5424",
  phoneLink: "tel:+989120835424",
};

let lastKnown = { ...SITE_CONTACT_DEFAULTS };

export function getSiteContactSync() {
  return lastKnown;
}

export function setSiteContactSyncCache(contact) {
  lastKnown = contact;
}