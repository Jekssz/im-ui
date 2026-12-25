'use client';

import { HeaderAccount } from './account';
import { HeaderBrand } from './brand';
import { HeaderMenuButton } from './menu-button';
import { HeaderRoot } from './root';

export const Header = {
  Root: HeaderRoot,
  MenuButton: HeaderMenuButton,
  Brand: HeaderBrand,
  Account: HeaderAccount,
};

export type {
  HeaderAccountContentProps,
  HeaderAccountIdentityProps,
  HeaderAccountLinkProps,
  HeaderAccountNavigationProps,
  HeaderAccountTriggerProps,
} from './account';
export type { HeaderBrandProps } from './brand';
export type { HeaderMenuButtonProps } from './menu-button';
export type { HeaderRootProps } from './root';

