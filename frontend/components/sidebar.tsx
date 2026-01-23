"use client"

import React from "react"

import {
  Calendar,
  Users,
  History,
  DollarSign,
  BarChart3,
  Menu,
  X,
  Stethoscope,
  AlertCircle,
  Layout,
  ShoppingBag,
  Package,
  ShoppingCart,
  Receipt,
  Settings,
  LogOut,
  MessageCircle,
  Star,
  ClipboardList,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "./auth-context"

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export function Sidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }: SidebarProps) {
  const { role, logout } = useAuth()
  const [currentModule, setCurrentModule] = React.useState<"CLINIC" | "SHOP">(role === "SHOP" ? "SHOP" : "CLINIC")

  React.useEffect(() => {
    if (role === "SHOP") setCurrentModule("SHOP")
    if (role === "CLINIC") setCurrentModule("CLINIC")
  }, [role])

  const clinicItems = [
    { id: "dashboard", label: "Bosh sahifa", icon: Layout },
    { id: "queue", label: "Navbat tizimi", icon: Calendar },
    { id: "customers", label: "Mijozlar", icon: Users },
    { id: "medical", label: "Tibbiy tarix", icon: History },
    { id: "debt", label: "Qarzlar", icon: DollarSign },
    { id: "alerts", label: "Ogohlantirishlar", icon: AlertCircle },
    { id: "feedback", label: "Mijozlar Baholari", icon: Star },

    { id: "unified-analytics", label: "Hisobotlar & Tahlil", icon: BarChart3 },
  ]

  const shopItems = [
    { id: "shop-dashboard", label: "Bosh sahifa", icon: Layout },
    { id: "shop-inventory", label: "Ombor & Mahsulotlar", icon: Package },
    { id: "shop-pos", label: "Sotuv (Kassa)", icon: ShoppingCart },
    { id: "shop-orders-management", label: "Buyurtmalar & Savdo", icon: ClipboardList },
    { id: "shop-reports", label: "Hisobotlar", icon: BarChart3 },

    { id: "bot-game-module", label: "Bot & O'yinlar", icon: Settings },
  ]

  const menuItems = currentModule === "SHOP" ? shopItems : clinicItems


  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } fixed lg:static lg:translate-x-0 w-64 h-full bg-sidebar border-r border-sidebar-border transition-transform duration-300 z-40 overflow-y-auto`}
      >
        {/* Header */}
        {/* Header */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
              {currentModule === "SHOP" ? (
                <ShoppingBag className="w-6 h-6 text-sidebar-primary-foreground" />
              ) : (
                <Stethoscope className="w-6 h-6 text-sidebar-primary-foreground" />
              )}
            </div>
            <div>
              <h1 className="font-bold text-lg text-sidebar-foreground">
                {currentModule === "SHOP" ? "Pet Shop" : "Vet Clinic"}
              </h1>
              <p className="text-xs text-sidebar-accent-foreground">
                {currentModule === "SHOP" ? "Store" : "Pro"}
              </p>
            </div>
          </div>

          {/* Module Switcher for Admin */}
          {role === "ADMIN" && (
            <div className="flex gap-2 mt-4 p-1 bg-muted rounded-lg border border-sidebar-border">
              <Button
                variant={currentModule === "CLINIC" ? "secondary" : "ghost"}
                size="sm"
                className="flex-1 text-[10px] h-7 px-1"
                onClick={() => {
                  setCurrentModule("CLINIC")
                  setActiveTab("dashboard")
                }}
              >
                Klinika
              </Button>
              <Button
                variant={currentModule === "SHOP" ? "secondary" : "ghost"}
                size="sm"
                className="flex-1 text-[10px] h-7 px-1"
                onClick={() => {
                  setCurrentModule("SHOP")
                  setActiveTab("shop-dashboard")
                }}
              >
                Do'kon
              </Button>
            </div>
          )}
        </div>

        {/* Menu items */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === item.id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* User Info (Bottom) */}
        <div className="p-4 border-t border-sidebar-border mt-auto">
          <div className="flex items-center justify-between">
            <div className="text-sm text-sidebar-foreground">
              <p className="font-bold">{currentModule === "SHOP" ? "Pet Shop" : "Vet Clinic"}</p>
              <p className="text-xs text-muted-foreground">{role === "ADMIN" ? "Admin" : (role === "SHOP" ? "Manager" : "Staff")}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout()} title="Chiqish">
              <LogOut className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {
        sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )
      }
    </>
  )
}
