import React from 'react';
import { AuthGuard } from '@/components/AuthGuard';
import DashboardLayoutWrapper from '@/components/DashboardLayoutWrapper';
import { FinanceSidebar } from '@/components/temp-plan-workaround/FinanceSidebar';

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={['finance']}>
      <DashboardLayoutWrapper Sidebar={FinanceSidebar}>
        {children}
      </DashboardLayoutWrapper>
    </AuthGuard>
  );
}

