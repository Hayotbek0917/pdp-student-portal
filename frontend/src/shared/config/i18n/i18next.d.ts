import "i18next";
import type { resources } from "../shared/config/i18n/i18n";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "auth";
    resources: typeof resources;
  }
}
