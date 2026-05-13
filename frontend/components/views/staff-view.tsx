"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, UserPlus, Phone, Mail, Award, TrendingUp, Star, MoreHorizontal, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ClinicAPI } from "@/services/api"
import { toast } from "sonner"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { StaffDialog } from "./staff-dialog"

export function StaffView() {
    const [staff, setStaff] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [dialogOpen, setDialogOpen] = useState(false)
    const [selectedMember, setSelectedMember] = useState<any>(null)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            // Get users and performance stats in parallel
            const [usersRes, statsRes] = await Promise.all([
                ClinicAPI.getUsers(),
                ClinicAPI.getStaffPerformance()
            ])

            const users = Array.isArray(usersRes.data) ? usersRes.data : []
            const stats = Array.isArray(statsRes.data) ? statsRes.data : []

            // Merge stats into user objects
            const merged = users.map(user => {
                const stat = stats.find(s => s.name === user.username || s.name === `${user.first_name} ${user.last_name}`)
                return {
                    ...user,
                    total_visits: stat?.total_visits || 0,
                    total_revenue: stat?.total_revenue || 0
                }
            })

            setStaff(merged)
        } catch (error) {
            console.error(error)
            toast.error("Ma'lumotlarni yuklashda xatolik")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Haqiqatan ham ushbu xodimni o'chirmoqchimisiz?")) return
        try {
            await ClinicAPI.deleteUser(id)
            toast.success("Xodim o'chirildi")
            fetchData()
        } catch (error) {
            toast.error("Xatolik yuz berdi")
        }
    }

    const handleEdit = (member: any) => {
        setSelectedMember(member)
        setDialogOpen(true)
    }

    const handleAdd = () => {
        setSelectedMember(null)
        setDialogOpen(true)
    }

    const filtered = staff.filter(s =>
        `${s.first_name} ${s.last_name} ${s.username}`.toLowerCase().includes(search.toLowerCase())
    )

    const getRoleLabel = (role: string) => {
        const labels: any = {
            "ADMIN": "Admin",
            "DOCTOR": "Shifokor",
            "RECEPTIONIST": "Registrator",
            "ASSISTANT": "Yordamchi"
        }
        return labels[role] || role
    }

    return (
        <div className="p-4 lg:p-8 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Xodimlar va Shifokorlar</h1>
                    <p className="text-muted-foreground">Klinika jamoasi boshqaruvi va samaradorlik</p>
                </div>
                <Button className="gap-2" onClick={handleAdd}>
                    <UserPlus className="w-4 h-4" />
                    Yangi xodim
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Ism yoki login bo'yicha qidirish..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                />
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => <div key={i} className="h-64 bg-muted rounded-xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((member) => (
                        <Card key={member.id} className="overflow-hidden hover:shadow-lg transition-shadow border-muted/50">
                            <CardHeader className="pb-4 relative">
                                <div className="absolute top-4 right-4">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Amallar</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={() => handleEdit(member)}>Tahrirlash</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(member.id)}>O'chirish</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold border-2 border-primary/20">
                                        {member.first_name?.[0] || member.username[0].toUpperCase()}
                                        {member.last_name?.[0] || ""}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{member.first_name} {member.last_name}</CardTitle>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant={member.role === 'ADMIN' ? 'default' : 'secondary'}>
                                                {getRoleLabel(member.role)}
                                            </Badge>
                                            <span className="text-[10px] text-muted-foreground">@{member.username}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                            <UserCheck className="w-3 h-3" /> Qabullar
                                        </p>
                                        <p className="font-bold">{member.total_visits} ta</p>
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                                            <TrendingUp className="w-3 h-3" /> Daromad
                                        </p>
                                        <p className="font-bold text-green-600">{Number(member.total_revenue).toLocaleString()} UZS</p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                        <span className="text-sm font-semibold">O'rtacha baho</span>
                                    </div>
                                    <span className="font-bold">4.8 / 5.0</span>
                                </div>

                                <div className="space-y-2 pt-2">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Mail className="w-4 h-4" />
                                        <span>{member.email || "email mavjud emas"}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {filtered.length === 0 && (
                        <div className="col-span-full text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
                            Hech qanday xodim topilmadi
                        </div>
                    )}
                </div>
            )}

            <StaffDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                member={selectedMember}
                onSuccess={fetchData}
            />
        </div>
    )
}
