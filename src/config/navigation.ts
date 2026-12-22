import type { LucideIcon } from "lucide-react";
import {
  Award,
  BadgeDollarSign,
  Boxes,
  Building2,
  CreditCard,
  Database,
  Factory,
  FileCheck2,
  FolderTree,
  Globe,
  Languages,
  LayoutDashboard,
  MailCheck,
  MessageSquareMore,
  Package,
  Percent,
  ReceiptText,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Store,
  Tags,
  Truck,
  UserCog,
  Users,
  Warehouse,
} from "lucide-react";
import type { PermissionCode, RoleCode } from "@/types/api";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles?: readonly RoleCode[];
  permissions?: readonly PermissionCode[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const adminNavGroups: NavGroup[] = [
  {
    label: "Platform Overview",
    items: [
      {
        title: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        title: "Users & RBAC",
        href: "/admin/users",
        icon: Users,
        permissions: ["users:read"],
      },
      {
        title: "Platform Staff",
        href: "/admin/platform-staff",
        icon: UserCog,
        roles: ["super_admin", "platform_admin"],
        permissions: ["staff:read"],
      },
    ],
  },
  {
    label: "Verification & Compliance",
    items: [
      {
        title: "Sellers",
        href: "/admin/sellers",
        icon: Store,
        roles: ["super_admin", "platform_admin"],
        permissions: ["seller:read"],
      },
      {
        title: "B2B Companies",
        href: "/admin/companies",
        icon: Building2,
        roles: ["super_admin", "platform_admin"],
        permissions: ["company:read"],
      },
      {
        title: "KYC Documents",
        href: "/admin/documents",
        icon: FileCheck2,
        roles: ["super_admin", "platform_admin"],
        permissions: ["documents:read"],
      },
      {
        title: "Tax Registrations",
        href: "/admin/tax-registrations",
        icon: ReceiptText,
        roles: ["super_admin", "platform_admin"],
        permissions: ["tax_registrations:read"],
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        title: "Categories",
        href: "/admin/categories",
        icon: FolderTree,
        roles: ["super_admin", "platform_admin"],
        permissions: ["taxonomy:read"],
      },
      {
        title: "Brands",
        href: "/admin/brands",
        icon: Award,
        roles: ["super_admin", "platform_admin"],
        permissions: ["taxonomy:read"],
      },
      {
        title: "Attributes",
        href: "/admin/attributes",
        icon: SlidersHorizontal,
        roles: ["super_admin", "platform_admin"],
        permissions: ["taxonomy:read"],
      },
      {
        title: "Products Moderation",
        href: "/admin/products",
        icon: Package,
        roles: ["super_admin", "platform_admin"],
        permissions: ["catalog:read"],
      },
      {
        title: "Listings Moderation",
        href: "/admin/listings",
        icon: Tags,
        roles: ["super_admin", "platform_admin"],
        permissions: ["moderation:read"],
      },
      {
        title: "Q&A Moderation",
        href: "/admin/questions",
        icon: MessageSquareMore,
        roles: ["super_admin", "platform_admin"],
        permissions: ["moderation:read"],
      },
      {
        title: "Review Moderation",
        href: "/admin/reviews",
        icon: Star,
        roles: ["super_admin", "platform_admin"],
        permissions: ["moderation:read"],
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "Platform Settings",
        href: "/admin/settings",
        icon: Settings,
        roles: ["super_admin", "platform_admin"],
        permissions: ["settings:read"],
      },
      {
        title: "Multi-Language",
        href: "/admin/multi-language",
        icon: Languages,
        roles: ["super_admin", "platform_admin"],
        permissions: ["locales:read"],
      },
      {
        title: "Translations",
        href: "/admin/translations",
        icon: Globe,
        roles: ["super_admin", "platform_admin"],
        permissions: ["translations:read"],
      },
      {
        title: "Notification Templates",
        href: "/admin/notification-templates",
        icon: MailCheck,
        roles: ["super_admin", "platform_admin"],
        permissions: ["notifications:read"],
      },
      {
        title: "Reference Data",
        href: "/admin/reference-data",
        icon: Database,
        roles: ["super_admin", "platform_admin"],
        permissions: ["reference:read"],
      },
      {
        title: "FX & Tax Engine",
        href: "/admin/fx-tax",
        icon: Percent,
        roles: ["super_admin", "platform_admin"],
        permissions: ["fx_tax:read"],
      },
      {
        title: "Shipping & Carriers",
        href: "/admin/shipping",
        icon: Truck,
        roles: ["super_admin", "platform_admin"],
        permissions: ["shipping:read"],
      },
      {
        title: "Audit Logs",
        href: "/admin/audit-logs",
        icon: ScrollText,
        roles: ["super_admin", "platform_admin"],
        permissions: ["audit_logs:read"],
      },
    ],
  },
];

export const sellerNavGroups: NavGroup[] = [
  {
    label: "Store Workspace",
    items: [
      {
        title: "Overview",
        href: "/seller",
        icon: LayoutDashboard,
      },
      {
        title: "Store Onboarding",
        href: "/seller/onboarding",
        icon: Store,
      },
      {
        title: "Profile & Policies",
        href: "/seller/profile",
        icon: ShieldCheck,
        permissions: ["seller:read"],
      },
    ],
  },
  {
    label: "Operations & Compliance",
    items: [
      {
        title: "KYC Verifications",
        href: "/seller/verifications",
        icon: FileCheck2,
        permissions: ["seller:read"],
      },
      {
        title: "Team & Invitations",
        href: "/seller/team",
        icon: Users,
        permissions: ["seller:read"],
      },
      {
        title: "Payout Methods",
        href: "/seller/payouts",
        icon: CreditCard,
        permissions: ["seller:read"],
      },
      {
        title: "Warehouses",
        href: "/seller/warehouses",
        icon: Warehouse,
        permissions: ["seller:read"],
      },
      {
        title: "Suppliers",
        href: "/seller/suppliers",
        icon: Factory,
        permissions: ["seller:read"],
      },
      {
        title: "Products",
        href: "/seller/products",
        icon: Package,
        permissions: ["seller:read"],
      },
      {
        title: "Listings",
        href: "/seller/listings",
        icon: Tags,
        permissions: ["seller:read"],
      },
      {
        title: "Price Lists",
        href: "/seller/price-lists",
        icon: BadgeDollarSign,
        permissions: ["seller:read"],
      },
      {
        title: "Inventory & POs",
        href: "/seller/inventory",
        icon: Boxes,
        permissions: ["seller:read"],
      },
      {
        title: "Shipping",
        href: "/seller/shipping",
        icon: Truck,
        permissions: ["seller:read"],
      },
      {
        title: "Promotions",
        href: "/seller/promotions",
        icon: Percent,
        permissions: ["seller:read"],
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        title: "Security & Settings",
        href: "/seller/settings",
        icon: Settings,
      },
    ],
  },
];
