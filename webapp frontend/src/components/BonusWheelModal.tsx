import { useState, useRef, useEffect } from 'react';
import { X, Trophy, Sparkles, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { hapticFeedback } from '@/lib/telegram';

interface BonusWheelModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PRIZES = [
    { id: 1, text: "5% Skidka", color: "#FF6B6B", probability: 0.3 },
    { id: 2, text: "Bepul Yetkazish", color: "#4ECDC4", probability: 0.1 },
    { id: 3, text: "10% Skidka", color: "#45B7D1", probability: 0.05 },
    { id: 4, text: "Yana urining", color: "#96CEB4", probability: 0.4 },
    { id: 5, text: "O'yinchoq", color: "#FFEEAD", probability: 0.05 },
    { id: 6, text: "3% Skidka", color: "#D4A5A5", probability: 0.1 },
];

export const BonusWheelModal = ({ isOpen, onClose }: BonusWheelModalProps) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [hasSpin, setHasSpin] = useState(true);
    const [prize, setPrize] = useState<string | null>(null);
    const wheelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            hapticFeedback('light');
        }
    }, [isOpen]);

    const spin = () => {
        if (isSpinning || !hasSpin) return;

        setIsSpinning(true);
        hapticFeedback('medium');
        setPrize(null);

        // Calculate random prize based on probability
        const random = Math.random();
        let probabilitySum = 0;
        let selectedPrizeIndex = 0;

        for (let i = 0; i < PRIZES.length; i++) {
            probabilitySum += PRIZES[i].probability;
            if (random <= probabilitySum) {
                selectedPrizeIndex = i;
                break;
            }
        }

        // Wheel animation logic
        // Each segment is 60 degrees (360 / 6)
        // We want to land on the center of the segment
        const segmentAngle = 360 / PRIZES.length;
        // Extra rotations for effect (5-10 full spins)
        const extraSpins = 360 * (5 + Math.floor(Math.random() * 5));
        // Calculate final rotation to land on the selected prize
        // Note: CSS rotation is clockwise. 0 degrees is usually at top or right depending on setup.
        // Let's assume 0 is at top. If prize index 0 is at top, we need to rotate 0.
        // Actually, to make index i land at top pointer, we need to rotate counter-clockwise or 
        // calculate clockwise rotation: 360 - (i * segmentAngle).

        // Adding some random offset within the segment for realism (-25 to +25 degrees)
        const randomOffset = Math.floor(Math.random() * 50) - 25;

        const stopAngle = (360 - (selectedPrizeIndex * segmentAngle)) + extraSpins + randomOffset;

        if (wheelRef.current) {
            wheelRef.current.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
            wheelRef.current.style.transform = `rotate(${stopAngle}deg)`;
        }

        setTimeout(() => {
            setIsSpinning(false);
            setHasSpin(false);
            setPrize(PRIZES[selectedPrizeIndex].text);
            hapticFeedback('success');

            // Confetti effect
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFEEAD']
            });

        }, 4000); // Match transition duration
    };

    const handleShare = () => {
        hapticFeedback('light');
        // Simulate checking for more spins logic
        if (window.Telegram?.WebApp) {
            window.Telegram.WebApp.openTelegramLink("https://t.me/share/url?url=https://t.me/GulliverPetBot&text=Bepul%20sovg'a%20oling!");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] animate-fade-in flex items-center justify-center px-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-background/90 backdrop-blur-sm"
                onClick={!isSpinning ? onClose : undefined}
            />

            {/* Modal Content */}
            <div className="relative w-full max-w-sm bg-card rounded-3xl shadow-xl border border-border p-6 animate-scale-in overflow-hidden">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    disabled={isSpinning}
                    className="absolute right-4 top-4 p-2 rounded-full bg-muted/50 text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="text-center mb-6">
                    <h2 className="text-2xl font-black gradient-text inline-flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-yellow-500" />
                        Bonus G'ildiragi
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        G'ildirakni aylantiring va yutuqqa ega bo'ling!
                    </p>
                </div>

                {/* Wheel Container */}
                <div className="relative w-64 h-64 mx-auto mb-8">
                    {/* Pointer */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                        <div className="w-8 h-8 bg-foreground rotate-45 transform origin-center shadow-lg border-2 border-background" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)', borderRadius: '4px 0 0 0' }}></div>
                    </div>

                    {/* The Wheel */}
                    <div
                        ref={wheelRef}
                        className="w-full h-full rounded-full border-4 border-card shadow-inner relative overflow-hidden transition-transform"
                        style={{ transform: 'rotate(0deg)' }}
                    >
                        {PRIZES.map((item, index) => (
                            <div
                                key={item.id}
                                className="absolute w-full h-full text-center pt-4 text-xs font-bold text-white"
                                style={{
                                    backgroundColor: item.color,
                                    transform: `rotate(${index * (360 / PRIZES.length)}deg)`,
                                    clipPath: 'polygon(0 0, 50% 50%, 100% 0)', // This creates a triangle segment properly? Or logic is tricky. 
                                    // Simplified conic gradient approach might be better visually but let's try segments
                                    // Actually, clip-path triangle for 6 segments (60deg) is not a simple triangle from top.
                                    // Easier approach: Conic gradient for background, and absolutely positioned text labels.
                                }}
                            >
                                {/* This simple div approach for segments is hard with standard CSS. 
                           Let's switch to a Conic Gradient background for the wheel and absolute text. 
                       */}
                            </div>
                        ))}

                        {/* Better Wheel Visual Implementation using Conic Gradient */}
                        <div className="absolute inset-0 rounded-full" style={{
                            background: `conic-gradient(
                        ${PRIZES.map((p, i) => `${p.color} ${i * (100 / 6)}% ${(i + 1) * (100 / 6)}%`).join(', ')}
                     )`
                        }}></div>

                        {/* Labels */}
                        {PRIZES.map((item, index) => {
                            const rotation = index * (360 / PRIZES.length) + (360 / PRIZES.length / 2); // Center of segment
                            return (
                                <div
                                    key={`label-${item.id}`}
                                    className="absolute left-0 top-0 w-full h-full flex flex-col items-center pt-6 pointer-events-none"
                                    style={{ transform: `rotate(${rotation}deg)` }}
                                >
                                    <span className="text-[10px] font-bold text-white drop-shadow-md px-1 bg-black/10 rounded-sm">
                                        {item.text}
                                    </span>
                                </div>
                            );
                        })}

                        {/* Center Dot */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-lg z-10"></div>
                    </div>
                </div>

                {/* Action Button */}
                <div className="space-y-4">
                    {prize ? (
                        <div className="text-center animate-scale-in">
                            <div className="inline-block p-3 rounded-full bg-green-100 text-green-600 mb-2">
                                <Trophy className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold text-foreground">Tabriklaymiz!</h3>
                            <p className="text-lg font-medium gradient-text">{prize}</p>
                        </div>
                    ) : (
                        <button
                            onClick={spin}
                            disabled={isSpinning || !hasSpin}
                            className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-lg shadow-button active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
                        >
                            {isSpinning ? "Aylanmoqda..." : "G'ildirakni aylantirish!"}
                        </button>
                    )}

                    {/* Referral Link */}
                    {!hasSpin && (
                        <button
                            onClick={handleShare}
                            className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors py-2"
                        >
                            <Share2 className="h-4 w-4" />
                            <span>Do'st chaqiring — yana 1 spin oling</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
