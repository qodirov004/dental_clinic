import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Activity, Syringe, FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Mock data types until we connect API
interface TimelineEvent {
    id: number;
    date: string;
    type: "VISIT" | "VACCINE" | "ANALYSIS";
    title: string;
    description: string;
    doctor?: string;
    details?: any;
}

interface PetProfile {
    name: string;
    species: string;
    breed: string;
    age: number;
    owner: string;
}

const TimelinePage = () => {
    const { uuid } = useParams<{ uuid: string }>();
    const [pet, setPet] = useState<PetProfile | null>(null);
    const [events, setEvents] = useState<TimelineEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        // In a real app, fetch from API using uuid
        // For now, simulate fetch
        const fetchData = async () => {
            try {
                const res = await fetch(`http://127.0.0.1:8000/api/clinic/pets/timeline/${uuid}/`);
                if (!res.ok) throw new Error("Timeline topilmadi");
                const data = await res.json();

                setPet(data.pet);
                setEvents(data.events);
            } catch (err) {
                setError("Ma'lumot topilmadi");
            } finally {
                setLoading(false);
            }
        };

        if (uuid) fetchData();
    }, [uuid]);

    if (loading) return <div className="p-8 text-center">Yuklanmoqda...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            {/* Header */}
            <div className="bg-white p-6 sticky top-0 z-10 shadow-sm">
                <h1 className="text-2xl font-bold text-primary">{pet?.name}</h1>
                <p className="text-muted-foreground text-sm">
                    {pet?.species} • {pet?.breed} • {pet?.age} yosh
                </p>
            </div>

            <div className="p-4 space-y-4">
                {events.map((event, index) => (
                    <div key={event.id} className="relative pl-6 border-l-2 border-primary/20 pb-6 last:pb-0">
                        {/* Timeline Dot */}
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-primary" />

                        <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold text-muted-foreground">
                                {new Date(event.date).toLocaleDateString("uz-UZ", { month: 'long', day: 'numeric', year: 'numeric' })}
                            </span>

                            <Card className="border-none shadow-sm">
                                <CardContent className="p-4 flex items-start gap-3">
                                    <div className="mt-1">
                                        {event.type === 'VISIT' && <Activity className="w-5 h-5 text-blue-500" />}
                                        {event.type === 'VACCINE' && <Syringe className="w-5 h-5 text-green-500" />}
                                        {event.type === 'ANALYSIS' && <FileText className="w-5 h-5 text-orange-500" />}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900">{event.title}</h3>
                                        <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                                        {event.doctor && (
                                            <p className="text-xs text-muted-foreground mt-1">👨‍⚕️ {event.doctor}</p>
                                        )}
                                    </div>
                                    <Button size="icon" variant="ghost" className="h-8 w-8">
                                        <ChevronRight className="w-4 h-4 text-gray-400" />
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TimelinePage;
