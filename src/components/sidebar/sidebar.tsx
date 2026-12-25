'use client';

import { SidebarDesktop } from './desktop';
import { SidebarBrand } from './brand';
import { SidebarFooter } from './footer';
import { SidebarMobile } from './mobile';
import { SidebarNavigation } from './navigation';
import { SidebarRoot } from './sidebar-context';

export const Sidebar = {
  Root: SidebarRoot,
  Brand: SidebarBrand,
  Desktop: SidebarDesktop,
  Mobile: SidebarMobile,
  Navigation: SidebarNavigation,
  Footer: SidebarFooter,
};

export type { SidebarRootProps } from './sidebar-context';
export type { SidebarBrandProps } from './brand';
export type { SidebarCollapseButtonProps, SidebarDesktopRootProps } from './desktop';
export type { SidebarMobileCloseButtonProps, SidebarMobileRootProps, SidebarMobileTriggerProps } from './mobile';
export type { SidebarGroupTitleProps, SidebarItemProps, SidebarNavigationProps } from './navigation';
export type { SidebarFooterProps } from './footer';
