"use client"

import { DashboardView } from "./views/dashboard-view"
import { QueueView } from "./views/queue-view"
import { CustomersView } from "./views/customers-view"
import { MedicalView } from "./views/medical-view"
import { DebtView } from "./views/debt-view"
import { AlertsView } from "./views/alerts-view"
import { FeedbackView } from "./views/feedback-view"
import { UnifiedAnalyticsView } from "./views/unified-analytics-view"

// Shop Views
import { ShopDashboardView } from "./views/shop/dashboard-view"
import { ShopInventoryView } from "./views/shop/inventory-view"
import { ShopPOSView } from "./views/shop/pos-view"
import { ShopOrdersManagementView } from "./views/shop/orders-management-view"
import { ShopReportsView } from "./views/shop/reports-view"
import { BotGameModuleView } from "./views/shop/bot-game-module-view"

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
      {activeTab === "unified-analytics" && <UnifiedAnalyticsView />}


      {/* Shop Views */}
      {activeTab === "shop-dashboard" && <ShopDashboardView onNavigate={onNavigate} />}
      {activeTab === "shop-inventory" && <ShopInventoryView />}
      {activeTab === "shop-pos" && <ShopPOSView />}
      {activeTab === "shop-orders-management" && <ShopOrdersManagementView onNavigate={onNavigate} />}
      {activeTab === "shop-reports" && <ShopReportsView />}

      {activeTab === "bot-game-module" && <BotGameModuleView />}
    </main>
  )
}
