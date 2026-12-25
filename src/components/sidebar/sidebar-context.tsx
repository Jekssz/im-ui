'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

export interface SidebarContextValue {
  collapsed: boolean;
  mobileOpen: boolean;
  setCollapsed: (collapsed: boolean) => void;
  setMobileOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export interface SidebarRootProps {
  children: ReactNode;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  mobileOpen?: boolean;
  defaultMobileOpen?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  onMobileOpenChange?: (open: boolean) => void;
}

export function SidebarRoot({
  children,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  mobileOpen: mobileOpenProp,
  defaultMobileOpen = false,
  onCollapsedChange,
  onMobileOpenChange,
}: SidebarRootProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = useState(defaultMobileOpen);
  const collapsed = collapsedProp ?? uncontrolledCollapsed;
  const mobileOpen = mobileOpenProp ?? uncontrolledMobileOpen;

  function setCollapsed(next: boolean) {
    if (collapsedProp === undefined) setUncontrolledCollapsed(next);
    onCollapsedChange?.(next);
  }

  function setMobileOpen(next: boolean) {
    if (mobileOpenProp === undefined) setUncontrolledMobileOpen(next);
    onMobileOpenChange?.(next);
  }

  return (
    <SidebarContext.Provider value={{ collapsed, mobileOpen, setCollapsed, setMobileOpen }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error('Sidebar subcomponents must be rendered inside Sidebar.Root.');
  return context;
}
