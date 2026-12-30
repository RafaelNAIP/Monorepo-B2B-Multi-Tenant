import type { SubscriptionStatus } from "./constants";
import type { BubbleStyle, ChatBackground, TenantFont } from "./theme-options";

export interface TenantTheme {
  primaryColor: string;
  borderRadius: number;
  logoUrl: string;
  // Ausentes em tenants anteriores a estas opções: ver THEME_DEFAULTS
  font?: TenantFont | null;
  chatBackground?: ChatBackground | null;
  bubbleStyle?: BubbleStyle | null;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  subscription: SubscriptionStatus;
  theme: TenantTheme;
  createdAt: Date;
}
