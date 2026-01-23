"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { api } from "@/services/api"
import { toast } from "sonner" // Assuming installed, or use alert for now


export function BotSettingsView() {
    const [token, setToken] = useState("")
    const [adminId, setAdminId] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        try {
            const res = await api.get("/users/settings/bot_token/")
            setToken(res.data.value)
        } catch (e) { }

        try {
            const res = await api.get("/users/settings/admin_telegram_id/")
            setAdminId(res.data.value)
        } catch (e) { }
    }

    const saveToken = async () => {
        setLoading(true)
        try {
            try {
                await api.put("/users/settings/bot_token/", { key: "bot_token", value: token })
            } catch {
                await api.post("/users/settings/", { key: "bot_token", value: token })
            }
            toast.success("Bot token saqlandi!")
        } catch (e) {
            toast.error("Xatolik")
        } finally {
            setLoading(false)
        }
    }

    const saveAdminId = async () => {
        setLoading(true)
        try {
            try {
                await api.put("/users/settings/admin_telegram_id/", { key: "admin_telegram_id", value: adminId })
            } catch {
                await api.post("/users/settings/", { key: "admin_telegram_id", value: adminId })
            }
            toast.success("Admin ID saqlandi!")
        } catch (e) {
            toast.error("Xatolik")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Bot Sozlamalari</h2>

            <Card>
                <CardHeader>
                    <CardTitle>Telegram Bot Token</CardTitle>
                    <CardDescription>Bot ishlashi uchun zarur bo'lgan token.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="token">Bot Token</Label>
                        <Input
                            id="token"
                            type="password"
                            placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                        />
                    </div>
                    <Button onClick={saveToken} disabled={loading}>
                        {loading ? "Saqlanmoqda..." : "Saqlash"}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Admin Telegram ID</CardTitle>
                    <CardDescription>Yangi buyurtmalar haqida xabarnoma boradigan ID.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="adminId">Telegram ID</Label>
                        <Input
                            id="adminId"
                            type="text"
                            placeholder="Masalan: 99890123"
                            value={adminId}
                            onChange={(e) => setAdminId(e.target.value)}
                        />
                    </div>
                    <Button onClick={saveAdminId} disabled={loading}>
                        {loading ? "Saqlanmoqda..." : "Saqlash"}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Xabarnomalar</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Eslatmalar avtomatik ravishda har kuni 09:00 da yuboriladi.</p>
                </CardContent>
            </Card>
        </div>
    )
}
