import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Copy, Gift, Clock, CheckCircle2 } from 'lucide-react';
import { GamesAPI } from '@/lib/api';
import { toast } from 'sonner';
import { hapticFeedback } from '@/lib/telegram';
import clsx from 'clsx';

const MyPrizesPage = () => {
    const navigate = useNavigate();
    const [prizes, setPrizes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyPrizes();
    }, []);

    const fetchMyPrizes = async () => {
        try {
            const res = await GamesAPI.getMyPrizes();
            setPrizes(res.data);
        } catch (error) {
            console.error("Error fetching my prizes:", error);
            toast.error("Yutuqlarni yuklashda xatolik");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (code: string) => {
        navigator.clipboard.writeText(code);
        toast.success("Kupon kodi nusxalandi!");
        hapticFeedback('selection');
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-4 flex items-center gap-3">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors"
                >
                    <ChevronLeft className="w-6 h-6 text-gray-600" />
                </button>
                <h1 className="text-xl font-bold text-gray-900">Mening Yutuqlarim</h1>
            </div>

            <div className="p-4 space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
                        <p>Yuklanmoqda...</p>
                    </div>
                ) : prizes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Gift className="w-16 h-16 text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900">Hozircha yutuqlar yo'q</h3>
                        <p className="text-gray-500 max-w-xs mt-2">Lucky Tower o'yinini o'ynang va yutuqlarni qo'lga kiriting!</p>
                        <button
                            onClick={() => navigate('/games/lucky-tower')}
                            className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/30 active:scale-95 transition-transform"
                        >
                            O'yinni Boshlash
                        </button>
                    </div>
                ) : (
                    prizes.map((session: any) => (
                        <div
                            key={session.id}
                            className={clsx(
                                "bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden",
                                session.is_used && "opacity-75 grayscale-[0.5]"
                            )}
                        >
                            {/* Status Badge */}
                            <div className={clsx(
                                "absolute top-0 right-0 px-3 py-1 text-xs font-bold rounded-bl-xl",
                                session.is_used ? "bg-gray-100 text-gray-500" : "bg-green-100 text-green-600"
                            )}>
                                {session.is_used ? "Ishlatilgan" : "Faol"}
                            </div>

                            <div className="flex gap-4">
                                <div className="w-20 h-20 bg-gray-50 rounded-xl flex items-center justify-center p-2 shrink-0">
                                    {session.prize_details?.image ? (
                                        <img
                                            src={session.prize_details.image.startsWith('http') ? session.prize_details.image : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}${session.prize_details.image}`}
                                            alt={session.prize_details.name}
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <Gift className="w-8 h-8 text-blue-300" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-900 line-clamp-1">{session.prize_details?.name}</h3>
                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{session.prize_details?.description}</p>

                                    {!session.is_used && session.coupon_code && (
                                        <div
                                            onClick={() => copyToClipboard(session.coupon_code)}
                                            className="mt-3 flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 cursor-pointer active:bg-blue-100 transition-colors group"
                                        >
                                            <span className="font-mono font-bold text-blue-700 tracking-wider flex-1 text-center">
                                                {session.coupon_code}
                                            </span>
                                            <Copy className="w-4 h-4 text-blue-400 group-hover:text-blue-600" />
                                        </div>
                                    )}

                                    {session.is_used && (
                                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                                            <CheckCircle2 className="w-4 h-4 text-gray-400" />
                                            <span>Ishlatilgan vaqti: {new Date(session.used_at || session.created_at).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {session.prize_details?.instructions && !session.is_used && (
                                <div className="mt-4 pt-4 border-t border-gray-50">
                                    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Qo'llash tartibi</p>
                                    <p className="text-sm text-gray-600 leading-relaxed">{session.prize_details.instructions}</p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MyPrizesPage;
