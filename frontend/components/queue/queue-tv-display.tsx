"use client"

import { useState, useEffect } from "react"
import { ClinicAPI } from "@/services/api"

export function QueueTVDisplay() {
  const [currentItem, setCurrentItem] = useState<any | null>(null)
  const [nextItems, setNextItems] = useState<any[]>([])
  const [time, setTime] = useState<string>("")

  useEffect(() => {
    fetchQueue()
    const interval = setInterval(fetchQueue, 5000) // Poll every 5 seconds

    const clockInterval = setInterval(() => {
      setTime(new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit", second: "2-digit" }))
    }, 1000)

    return () => {
      clearInterval(interval)
      clearInterval(clockInterval)
    }
  }, [])

  const fetchQueue = async () => {
    try {
      const res = await ClinicAPI.getVisits()
      const queue = Array.isArray(res.data) ? res.data : []

      const called = queue.find((q: any) => q.status === "CALLED" || q.status === "IN_PROGRESS")
      const waiting = queue.filter((q: any) => q.status === "WAITING")

      setCurrentItem(called || null)
      setNextItems(waiting) // Show all waiting items
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="w-full h-[calc(100vh-100px)] bg-[#0f172a] text-white flex flex-col p-6 font-sans rounded-2xl overflow-hidden border-4 border-white/10 shadow-2xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 px-4 bg-white/5 p-4 rounded-xl backdrop-blur-md">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-blue-400">DENTALCLINIC <span className="text-white">PRO</span></h1>
          <p className="text-blue-200/60 font-medium">NAVABAT TIZIMI</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-mono font-bold tracking-widest text-blue-400">{time}</p>
          <p className="text-xs text-white/40 uppercase tracking-[0.2em] font-bold">Toshkent Vaqti</p>
        </div>
      </div>

      {/* Main Content Split Area */}
      <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">

        {/* LEFT: Current Serving (Col 7) */}
        <div className="col-span-7 flex flex-col gap-4">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-3xl p-8 flex-1 flex flex-col items-center justify-center text-center shadow-xl border-2 border-white/20 relative overflow-hidden group">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>

            {currentItem ? (
              <div className="relative z-10 w-full animate-in fade-in zoom-in duration-500">
                <div className="inline-block px-6 py-2 bg-white/20 rounded-full backdrop-blur-md mb-8 border border-white/30">
                  <span className="text-xl font-bold uppercase tracking-widest">
                    {currentItem.status === "CALLED" ? "🔔 Chaqirilmoqda" : "⚕️ Qabulda"}
                  </span>
                </div>

                <div className="mb-8">
                  <p className="text-[12rem] leading-none font-black text-white drop-shadow-2xl">
                    {currentItem.queue_number}
                  </p>
                </div>

                <div className="space-y-4">
                  <p className="text-6xl font-black text-white">{currentItem.pet_name}</p>
                  <p className="text-3xl font-medium text-blue-100/80">{currentItem.customer_name}</p>
                  <div className="h-1 w-32 bg-blue-400 mx-auto mt-8 rounded-full shadow-[0_0_15px_rgba(96,165,250,0.5)]"></div>
                  {currentItem.veterinarian_name && (
                    <p className="text-2xl font-semibold text-blue-200 mt-6 bg-black/20 py-3 px-6 rounded-2xl inline-block border border-white/10">
                      Vrach: {currentItem.veterinarian_name}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center opacity-40">
                <p className="text-4xl mb-4 font-bold">Hozircha bo'sh</p>
                <div className="w-24 h-24 border-4 border-dashed border-white/50 rounded-full mx-auto animate-pulse flex items-center justify-center">
                  <span className="text-2xl">💤</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Waiting List (Col 5) */}
        <div className="col-span-5 flex flex-col bg-white/5 rounded-3xl border border-white/10 overflow-hidden backdrop-blur-sm">
          <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
            <h2 className="text-xl font-bold uppercase tracking-widest text-blue-300">Navbatda Turganlar</h2>
            <span className="bg-blue-600/50 text-xs font-bold px-3 py-1 rounded-full border border-blue-400/30">
              {nextItems.length} Bemor
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
            {nextItems.length > 0 ? (
              nextItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl p-4 transition-all duration-300 flex items-center gap-5 group"
                >
                  <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center text-3xl font-black shadow-lg group-hover:scale-110 transition-transform">
                    {item.queue_number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xl font-bold truncate group-hover:text-blue-300 transition-colors">{item.pet_name}</p>
                    <p className="text-sm text-white/50 truncate font-medium">{item.customer_name}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-white/20 italic">
                Kutish zalida hech kim yo'q
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Footer ticker or info */}
      <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-white/40 text-sm font-medium tracking-wide">
        <div className="flex gap-6">
          <p>📍 DentalClinic Pro - Dental Center</p>
          <p>📞 +998 00 000 00 00</p>
        </div>
        <p className="animate-pulse">● Live System Active</p>
      </div>
    </div>
  )
}
