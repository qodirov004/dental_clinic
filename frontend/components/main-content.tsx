"use client"

import { DashboardView } from "./views/dashboard-view"
import { QueueView } from "./views/queue-view"
import { CustomersView } from "./views/customers-view"
import { MedicalView } from "./views/medical-view"
import { DebtView } from "./views/debt-view"
import { AlertsView } from "./views/alerts-view"
import { FeedbackView } from "./views/feedback-view"
import { StaffView } from "./views/staff-view"
import { UnifiedAnalyticsView } from "./views/unified-analytics-view"

export function MainContent({
  activeTab,
  onNavigate
}: {
  activeTab: string,
  onNavigate: (tab: string) => void
}) {
  return (
    <main className="flex-1 overflow-auto">
      {/* Clinic Views */}
      {activeTab === "dashboard" && <DashboardView onNavigate={onNavigate} />}
      {activeTab === "queue" && <QueueView />}
      {activeTab === "customers" && <CustomersView />}
      {activeTab === "medical" && <MedicalView />}
      {activeTab === "debt" && <DebtView />}
      {activeTab === "alerts" && <AlertsView onNavigate={onNavigate} />}
      {activeTab === "feedback" && <FeedbackView />}
      {activeTab === "staff" && <StaffView />}
      {activeTab === "unified-analytics" && <UnifiedAnalyticsView />}
    </main>
  )
}
