import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Coins, BarChart3, Users, Moon } from 'lucide-react';
import { SlotMachine } from '@/components/games/SlotMachine';
import clsx from 'clsx';
import { hapticFeedback } from '@/lib/telegram';
import { toast } from 'sonner';
import { GamesAPI } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';

// Removed dummy fallback prizes to prevent showing stale demo data


const LuckyTowerPage = () => {
    // Force rebuild v2
    const navigate = useNavigate();
    const [balance, setBalance] = useState(0);
    const [spinCount, setSpinCount] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);
    const [winningPrizeId, setWinningPrizeId] = useState<number | undefined>(undefined);
    const [wonPrize, setWonPrize] = useState<any>(null);
    const [isWinModalOpen, setIsWinModalOpen] = useState(false);

    // In a real app you'd fetch these from backend, for now we fallback to dummy if API doesn't return list
    // In a real app you'd fetch these from backend, for now we fallback to dummy if API doesn't return list
    // Initialize empty to show loading state instead of dummy data
    const [displayPrizes, setDisplayPrizes] = useState<any[]>([]);

    useEffect(() => {
        fetchPrizes();
        fetchWallet();
    }, []);

    const fetchPrizes = async () => {
        try {
            console.log("Fetching prizes...");
            const res = await GamesAPI.getPrizes();
            console.log("Prizes response:", res.data);
            if (res.data && res.data.length > 0) {
                const prizesWithImages = res.data.map(p => ({
                    ...p,
                    // Ensure full URL for images if not already absolute
                    // Proxy handles the /media path correctly now
                    image: p.image
                }));
                setDisplayPrizes(prizesWithImages);
            } else {
                console.warn("No prizes found in response");
                // keep dummy fallback if empty
            }
        } catch (error) {
            console.error("Error fetching prizes:", error);
        }
    };

    const fetchWallet = async () => {
        try {
            const res = await GamesAPI.getWallet();
            setBalance(res.data.balance || 0);
            setSpinCount(res.data.spins || 0);
        } catch (error) {
            console.error("Error fetching wallet:", error);
        }
    };

    const handleSpin = async () => {
        // if (spins <= 0 && balance < 500) {
        //     toast.error("Hisobingizda mablag' yetarli emas!", { description: "Spin narxi: 500 coin" });
        //     hapticFeedback('error');
        //     return;
        // }

        hapticFeedback('medium');
        setIsSpinning(true);
        setWinningPrizeId(undefined);

        try {
            const res = await GamesAPI.spin();
            const { prize, wallet } = res.data;

            // Wait a bit for animation start before setting winner
            // We set the winner ID, and the SlotMachine component handles the visual stop
            // Wait 5 seconds (as requested) before stopping
            setTimeout(() => {
                setWinningPrizeId(prize.id);
            }, 5000);

        } catch (error: any) {
            setIsSpinning(false);
            console.error("Spin error:", error);
            const errorMsg = error.response?.data?.error || "Xatolik yuz berdi";
            toast.error("Uzr!", { description: errorMsg });
            hapticFeedback('error');
        }
    };

    const handleSpinComplete = (prize: any) => {
        setIsSpinning(false);
        setWinningPrizeId(undefined); // Reset so effect doesn't re-trigger
        hapticFeedback('success');

        // Refresh wallet to get exact server state
        fetchWallet();

        if (prize.name === 'Try Again') {
            toast("Omad keyingi safar!", { description: "Yana urinib ko'ring" });
        } else {
            setWonPrize(prize);
            setIsWinModalOpen(true);

            // Trigger confetti again for the modal
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.5 },
                zIndex: 99999 // Above modal
            });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100 overflow-hidden relative">
            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4 flex items-center justify-between backdrop-blur-md bg-white/70 border-b border-gray-100 shadow-sm">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600">
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                    onClick={() => navigate('/games/my-prizes')}
                    className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold border border-yellow-200 shadow-sm active:scale-95 transition-transform"
                >
                    Mening Yutuqlarim
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
                    <Coins className="w-4 h-4 text-blue-500 fill-blue-500" />
                    <div className="flex flex-col items-end leading-none">
                        <span className="font-bold text-sm tracking-wide text-blue-700">{balance.toLocaleString()}</span>
                        {spinCount > 0 && <span className="text-[10px] text-blue-500 font-medium">{spinCount} Free Spins</span>}
                    </div>
                </div>
                {/* <div className="w-10"></div> */}
            </header>

            {/* Main Content */}
            <main className="h-screen flex flex-col items-center justify-center relative px-6 pt-20 pb-24">

                {/* Logo / Brand */}
                <div className="absolute top-24 flex flex-col items-center animate-fade-in-down">
                    <h1 className="text-3xl font-black italic tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 drop-shadow-sm">
                        LUCKY <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-2 py-0.5 ml-1 text-xl rounded-lg transform -skew-x-6 inline-block shadow-lg shadow-blue-500/30">TOWER</span>
                    </h1>
                </div>

                {/* Slot Machine */}
                <div className="w-full max-w-sm z-10 mt-10">
                    <SlotMachine
                        prizes={displayPrizes}
                        isSpinning={isSpinning}
                        winningPrizeId={winningPrizeId}
                        onSpinComplete={handleSpinComplete}
                    />
                </div>

                {/* Spin Button */}
                <div className="absolute bottom-24 w-full px-6 max-w-sm z-20">
                    <button
                        onClick={handleSpin}
                        disabled={isSpinning || spinCount <= 0}
                        className={clsx(
                            "w-full h-16 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-xl tracking-wider shadow-xl shadow-blue-500/20",
                            "flex items-center justify-center gap-3 transition-all active:scale-95 hover:shadow-2xl hover:shadow-blue-500/40",
                            (isSpinning || spinCount <= 0) && "opacity-80 cursor-not-allowed scale-[0.98] saturate-50"
                        )}
                    >
                        <span>{spinCount > 0 ? "FREE SPIN" : "SPIN"}</span>
                    </button>
                </div>

                {/* Bottom Nav */}
                <div className="fixed bottom-6 flex gap-4 w-full max-w-sm px-6 z-20">
                    <button
                        onClick={() => navigate('/games/leaderboard')}
                        className="flex-1 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <BarChart3 className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-semibold text-gray-600">Reyting</span>
                    </button>
                    <button
                        onClick={() => navigate('/games/friends')}
                        className="flex-1 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <Users className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-semibold text-gray-600">Do'stlar</span>
                    </button>
                </div>
            </main>

            {/* Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-200/20 blur-[100px] rounded-full mix-blend-multiply"></div>
                <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-indigo-200/20 blur-[80px] rounded-full mix-blend-multiply"></div>
            </div>
            {/* Win Modal */}
            <Dialog open={isWinModalOpen} onOpenChange={setIsWinModalOpen}>
                <DialogContent className="sm:max-w-md bg-white border-0 rounded-3xl shadow-2xl p-0 overflow-hidden">
                    <div className="bg-gradient-to-b from-blue-500 to-indigo-600 p-8 text-center relative overflow-hidden">
                        {/* Background Deco */}
                        <div className="absolute inset-0 opacity-20">
                            <div className="absolute top-0 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                            <div className="absolute bottom-0 -right-10 w-40 h-40 bg-purple-400 rounded-full blur-3xl"></div>
                        </div>

                        <DialogTitle className="text-3xl font-black text-white italic tracking-wider drop-shadow-md relative z-10">
                            TABRIKLAYMIZ!
                        </DialogTitle>
                        <p className="text-blue-100 font-medium mt-2 relative z-10">Siz quyidagi yutuqni qo'lga kiritdingiz</p>
                        <DialogDescription className="sr-only">
                            Siz yutgan yutuq tafsilotlari
                        </DialogDescription>
                    </div>

                    <div className="p-8 flex flex-col items-center">
                        <div className="w-40 h-40 relative mb-6 animate-bounce-slow">
                            {/* Glow */}
                            <div className="absolute inset-0 bg-yellow-400/30 blur-2xl rounded-full"></div>
                            {wonPrize?.image ? (
                                <img src={wonPrize.image} alt={wonPrize.name} className="w-full h-full object-contain relative z-10 drop-shadow-xl transform hover:scale-110 transition-transform duration-300" />
                            ) : (
                                <span className="text-8xl flex items-center justify-center h-full relative z-10">🎁</span>
                            )}
                        </div>

                        <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">{wonPrize?.name}</h3>
                        <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">{wonPrize?.name}</h3>
                        {wonPrize?.description && <p className="text-gray-500 text-center mb-6 bg-gray-50 px-4 py-2 rounded-lg text-sm">{wonPrize.description}</p>}

                        {wonPrize?.instructions && (
                            <div className="w-full mb-6 bg-blue-50 rounded-xl p-4 border border-blue-100 text-left">
                                <p className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-1">Qo'llash tartibi</p>
                                <p className="text-sm text-blue-800 leading-relaxed">{wonPrize.instructions}</p>
                            </div>
                        )}

                        <Button
                            className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/30 transform active:scale-95 transition-all"
                            onClick={() => setIsWinModalOpen(false)}
                        >
                            QABUL QILISH
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div >
    );
};

export default LuckyTowerPage;
