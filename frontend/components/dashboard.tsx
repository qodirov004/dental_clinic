"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "./sidebar"
import { MainContent } from "./main-content"
import { AuthProvider, useAuth } from "./auth-context"
import { useRouter } from "next/navigation"

export function Dashboard() {
  return <DashboardGuard />
}

function DashboardGuard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  if (isLoading) return <div className="h-screen flex items-center justify-center">Yuklanmoqda...</div>
  if (!user) return null

  return <DashboardContent />
}

function DashboardContent() {
  const { role } = useAuth()
  const [activeTab, setActiveTab] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    if (role === "SHOP") {
      setActiveTab("shop-dashboard")
    } else if (role === "ADMIN") {
      setActiveTab("dashboard") // Admins start at Clinic but can switch
    } else {
      setActiveTab("dashboard")
    }
  }, [role])

  if (!activeTab) return null // Prevent flashing wrong content

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <MainContent activeTab={activeTab} onNavigate={setActiveTab} />
    </div>
  )
}
