import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Plus, Phone, Mail, MapPin, Edit2, Trash2 } from "lucide-react"
import { PetProfile } from "./pet-profile"
import { PetDialog } from "./pet-dialog"
import type { Customer, Pet } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { ClinicAPI, BillingAPI } from "@/services/api"
import { toast } from "sonner"

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        showConfirm?: (message: string, callback: (confirmed: boolean) => void) => void
      }
    }
  }
}

export function CustomerDetail({ customer: initialCustomer, onBack }: { customer: Customer; onBack: () => void }) {
  const [customer, setCustomer] = useState<any>(initialCustomer)
  const [selectedPet, setSelectedPet] = useState<any>(null)
  const [editPet, setEditPet] = useState<any>(null)
  const [isPetDialogOpen, setIsPetDialogOpen] = useState(false)
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDetails()
  }, [])

  const fetchDetails = async () => {
    try {
      const res = await ClinicAPI.getCustomer(customer.id.toString())
      setCustomer(res.data)

      const invRes = await BillingAPI.getInvoices()
      setInvoices(invRes.data.filter((inv: any) => inv.customer === customer.id))
    } catch (e) {
      console.error(e)
    }
  }

  const handleDeletePet = async (petId: string) => {
    const message = "Haqiqatan ham ushbu hayvonni o'chirib tashlamoqchimisiz?";

    const proceed = async () => {
      try {
        await ClinicAPI.deletePet(petId)
        toast.success("Hayvon o'chirildi")
        fetchDetails()
      } catch (e) {
        toast.error("Xatolik yuz berdi")
      }
    };

    if (window.Telegram?.WebApp?.showConfirm) {
      window.Telegram.WebApp.showConfirm(message, (confirmed) => {
        if (confirmed) proceed();
      });
    } else if (confirm(message)) {
      proceed();
    }
  }

  const totalDebt = invoices
    .filter(inv => inv.status !== 'PAID')
    .reduce((total, inv) => total + Number(inv.total_amount), 0)

  if (selectedPet) {
    return <PetProfile pet={selectedPet} customer={customer} onBack={() => setSelectedPet(null)} />
  }

  return (
    <div className="p-4 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{customer.name}</h1>
          <p className="text-muted-foreground">
            Mijoz ma'lumoti | Ro'yxatga olingan: {new Date(customer.created_at || customer.createdAt).toLocaleDateString("uz-UZ")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Aloqa Ma'lumoti</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Telefon</p>
                    <p className="font-medium">{customer.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{customer.email || "Kiritilmagan"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground">Manzil</p>
                    <p className="font-medium">{customer.address || "Kiritilmagan"}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {totalDebt > 0 && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-destructive">Faol Qarzlar</p>
                    <p className="text-2xl font-bold text-destructive mt-1">{new Intl.NumberFormat('uz-UZ').format(totalDebt)} so'm</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Pets & History */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Hayvonlar ({customer.pets?.length || 0})</CardTitle>
                <CardDescription>Bemorlar ro'yxati</CardDescription>
              </div>
              <Button size="sm" onClick={() => { setEditPet(null); setIsPetDialogOpen(true); }} className="gap-2">
                <Plus className="w-4 h-4" />
                Yangi Hayvon
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customer.pets?.map((pet: any) => (
                  <div
                    key={pet.id}
                    className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors group relative"
                  >
                    <div className="flex items-start justify-between mb-3 cursor-pointer" onClick={() => setSelectedPet(pet)}>
                      <div>
                        <h3 className="font-semibold text-lg">{pet.name}</h3>
                        <p className="text-sm text-muted-foreground">{pet.breed || pet.species}</p>
                      </div>
                      <span className="text-2xl">
                        {pet.species === "it" ? "🐕" : pet.species === "mushuk" ? "🐱" : "🐾"}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm border-t pt-3 mt-3 cursor-pointer" onClick={() => setSelectedPet(pet)}>
                      <p><span className="text-muted-foreground">Tug'ilgan kuni:</span> {pet.birth_date ? new Date(pet.birth_date).toLocaleDateString("uz-UZ") : "Kiritilmagan"} ({pet.age} yosh)</p>
                      <p><span className="text-muted-foreground">Vazni:</span> {pet.weight} kg</p>
                    </div>

                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); setEditPet(pet); setIsPetDialogOpen(true); }}>
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); handleDeletePet(pet.id.toString()); }}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                {(!customer.pets || customer.pets.length === 0) && (
                  <div className="col-span-full py-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                    Hayvonlar yo'q
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="invoices" className="w-full">
            <TabsList>
              <TabsTrigger value="invoices">Invoiceler</TabsTrigger>
              <TabsTrigger value="history">Qabul Tarixi</TabsTrigger>
            </TabsList>

            <TabsContent value="invoices">
              <Card>
                <CardHeader>
                  <CardTitle>To'lovlar Tarixi</CardTitle>
                </CardHeader>
                <CardContent>
                  {invoices.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Invoiceler yo'q</p>
                  ) : (
                    <div className="space-y-3">
                      {invoices.map((invoice) => (
                        <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                          <div>
                            <p className="font-semibold">Invoice #{invoice.id}</p>
                            <p className="text-sm text-muted-foreground">{new Date(invoice.created_at).toLocaleDateString("uz-UZ")}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">{new Intl.NumberFormat('uz-UZ').format(Number(invoice.total_amount))} so'm</p>
                            <Badge variant={invoice.status === "PAID" ? "default" : "destructive"}>
                              {invoice.status === "PAID" ? "To'landi" : "Qarzdor"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle>Oxirgi Qabullar</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center py-8 text-muted-foreground">Tarix yuklanmoqda...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <PetDialog
        open={isPetDialogOpen}
        onOpenChange={setIsPetDialogOpen}
        pet={editPet}
        customerId={customer.id}
        onSuccess={fetchDetails}
      />
    </div>
  )
}
