"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ClinicAPI } from "@/services/api"
import { toast } from "sonner"

export function PetDialog({ open, onOpenChange, onSuccess, pet, customerId }: any) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        species: "",
        breed: "",
        birth_date: "",
        gender: "M",
        color: "",
        weight: "",
        microchip: ""
    })

    useEffect(() => {
        if (pet) {
            setFormData({
                name: pet.name,
                species: pet.species || "",
                breed: pet.breed || "",
                birth_date: pet.birth_date || "",
                gender: pet.gender || "M",
                color: pet.color || "",
                weight: pet.weight || "",
                microchip: pet.microchip || ""
            })
        } else {
            setFormData({
                name: "",
                species: "it",
                breed: "",
                birth_date: "",
                gender: "M",
                color: "",
                weight: "",
                microchip: ""
            })
        }
    }, [pet, open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const payload = { ...formData, customer: customerId }
            if (pet) {
                await ClinicAPI.updatePet(pet.id, payload)
                toast.success("Hayvon ma'lumotlari yangilandi")
            } else {
                await ClinicAPI.createPet(payload)
                toast.success("Yangi hayvon qo'shildi")
            }
            onSuccess()
            onOpenChange(false)
        } catch (error) {
            toast.error("Xatolik yuz berdi")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{pet ? "Hayvonni tahrirlash" : "Yangi hayvon qo'shish"}</DialogTitle>
                    <DialogDescription>
                        {pet ? "Hayvon ma'lumotlarini o'zgartiring" : "Yangi hayvon ma'lumotlarini to'ldiring"}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Ismi</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="gender">Jinsi</Label>
                            <Select value={formData.gender} onValueChange={v => setFormData({ ...formData, gender: v })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Jinsi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="M">Erkak (M)</SelectItem>
                                    <SelectItem value="F">Urg'ochi (F)</SelectItem>
                                    <SelectItem value="UNKNOWN">Noma'lum</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="species">Turi</Label>
                            <Select value={formData.species} onValueChange={v => setFormData({ ...formData, species: v })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Turi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="it">It</SelectItem>
                                    <SelectItem value="mushuk">Mushuk</SelectItem>
                                    <SelectItem value="qush">Qush</SelectItem>
                                    <SelectItem value="boshqa">Boshqa</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="breed">Breed (Zoti)</Label>
                            <Input
                                id="breed"
                                value={formData.breed}
                                onChange={e => setFormData({ ...formData, breed: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="birth_date">Tug'ilgan sanasi</Label>
                            <Input
                                id="birth_date"
                                type="date"
                                value={formData.birth_date}
                                onChange={e => setFormData({ ...formData, birth_date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="weight">Vazni (kg)</Label>
                            <Input
                                id="weight"
                                type="number"
                                step="0.1"
                                value={formData.weight}
                                onChange={e => setFormData({ ...formData, weight: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="color">Rangi</Label>
                            <Input
                                id="color"
                                value={formData.color}
                                onChange={e => setFormData({ ...formData, color: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="microchip">Microchip</Label>
                            <Input
                                id="microchip"
                                value={formData.microchip}
                                onChange={e => setFormData({ ...formData, microchip: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saqlanmoqda..." : "Saqlash"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
