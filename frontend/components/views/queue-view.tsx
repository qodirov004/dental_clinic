"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QueueReception } from "@/components/queue/queue-reception"
import { QueueTVDisplay } from "@/components/queue/queue-tv-display"

export function QueueView() {
  const [activeTab, setActiveTab] = useState("reception")

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-6">
        <TabsTrigger value="reception">Reception Panel</TabsTrigger>
        <TabsTrigger value="tv">TV Display</TabsTrigger>
      </TabsList>

      <TabsContent value="reception">
        <QueueReception />
      </TabsContent>

      <TabsContent value="tv">
        <QueueTVDisplay />
      </TabsContent>
    </Tabs>
  )
}
