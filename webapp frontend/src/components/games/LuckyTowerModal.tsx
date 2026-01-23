import { useState } from 'react';
import { X, Sparkles, Share2 } from 'lucide-react';
import { SlotMachine } from './SlotMachine';
import { hapticFeedback } from '@/lib/telegram';
import { toast } from 'sonner';

interface LuckyTowerModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PRIZES = [
    { id: 1, name: '5% Skidka', image: '', description: 'Discount', probability: 0.3 },
    { id: 2, name: 'Free Delivery', image: '', description: 'Bonus', probability: 0.1 },
    { id: 3, name: '10% Skidka', image: '', description: 'Discount', probability: 0.05 },
    { id: 4, name: 'Try Again', image: '', description: 'Miss', probability: 0.4 },
    { id: 5, name: 'Toy Gift', image: '', description: 'Physical', probability: 0.05 },
    { id: 6, name: '3% Skidka', image: '', description: 'Discount', probability: 0.1 },
];

export const LuckyTowerModal = ({ isOpen, onClose }: LuckyTowerModalProps) => {
    const [hasSpin, setHasSpin] = useState(true);

    const handleShare = () => {
        hapticFeedback('light');
        if (window.Telegram?.WebApp) {
            window.Telegram.WebApp.openTelegramLink("https://t.me/share/url?url=https://t.me/MyPetShop&text=Spin%20and%20Win!");
        }
    };

    const handleSpinComplete = (prize: any) => {
        setHasSpin(false);
        if (prize.name === 'Try Again') {
            toast("Omad keyingi safar!", { description: "Yana urinib ko'ring" });
        } else {
            toast.success("Tabriklaymiz!", {
                description: `Siz yutdingiz: ${prize.name}`,
                duration: 3000
            });
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] animate-fade-in flex items-center justify-center px-4">
            <div
                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                onClick={onClose}
            />
            <div className="relative w-full max-w-sm bg-[#111] rounded-3xl shadow-2xl border border-white/10 p-6 animate-scale-in overflow-hidden flex flex-col items-center">

                <div className="w-full flex items-center justify-between mb-4 z-10">
                    <h2 className="text-xl font-black text-white flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-yellow-400" />
                        Lucky Tower
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <SlotController
                    onComplete={handleSpinComplete}
                    hasSpin={hasSpin}
                />

                <div className="mt-6 w-full pt-4 border-t border-white/10">
                    <button
                        onClick={handleShare}
                        className="w-full flex items-center justify-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                    >
                        <Share2 className="w-4 h-4" />
                        <span>Do'st chaqiring — yana 1 ta spin oling</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

const SlotController = ({ onComplete, hasSpin }: { onComplete: (p: any) => void, hasSpin: boolean }) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [winnerId, setWinnerId] = useState<number | undefined>(undefined);

    const start = () => {
        if (!hasSpin) {
            toast.error("Sizda urinishlar qolmadi!");
            return;
        }
        setIsSpinning(true);
        setWinnerId(undefined);
        setTimeout(() => {
            const randomPrize = PRIZES[Math.floor(Math.random() * PRIZES.length)];
            setWinnerId(randomPrize.id);
        }, 1500);
    };

    const finish = (prize: any) => {
        setIsSpinning(false);
        onComplete(prize);
    };

    return (
        <div className="w-full flex flex-col items-center gap-6">
            <SlotMachine
                prizes={PRIZES}
                onSpinComplete={finish}
                isSpinning={isSpinning}
                winningPrizeId={winnerId}
            />
            <button
                onClick={start}
                disabled={isSpinning || !hasSpin}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
            >
                {isSpinning ? "Aylanmoqda..." : hasSpin ? "SPIN" : "No Spins Left"}
            </button>
        </div>
    );
}
