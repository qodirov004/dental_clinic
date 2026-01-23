import { useRef, useEffect, useMemo } from 'react';
import { motion, useAnimation, useSpring } from 'framer-motion';
import { clsx } from 'clsx';
import confetti from 'canvas-confetti';
import { hapticFeedback } from '@/lib/telegram';

interface SlotMachineProps {
    prizes: any[];
    isSpinning: boolean;
    winningPrizeId?: number;
    onSpinComplete?: (prize: any) => void;
}

const ITEM_HEIGHT = 160;

export const SlotMachine = ({ prizes, isSpinning, winningPrizeId, onSpinComplete }: SlotMachineProps) => {
    const controls = useAnimation();

    // Create a massive list for "infinite" feeling
    // Memoize to avoid recalculation on every render
    const repeatedPrizes = useMemo(() => {
        if (!prizes || prizes.length === 0) return [];
        return Array(50).fill(prizes).flat();
    }, [prizes]);

    const INITIAL_OFFSET = prizes.length > 0 ? -ITEM_HEIGHT * prizes.length * 25 : 0; // Start at middle (set 25)

    useEffect(() => {
        // Initialize position to middle when prizes load
        if (prizes.length > 0 && !isSpinning && winningPrizeId === undefined) {
            controls.set({ y: INITIAL_OFFSET });
        }
    }, [prizes, INITIAL_OFFSET, controls, isSpinning, winningPrizeId]);

    useEffect(() => {
        // Order matters! Check for winner first to trigger stop sequence.
        if (winningPrizeId !== undefined) {
            // Stop logic
            let winnerIndex = prizes.findIndex(p => p.id === winningPrizeId);
            if (winnerIndex === -1) {
                console.warn(`Winning prize ID ${winningPrizeId} not found in prizes list. Defaulting to index 0.`);
                winnerIndex = 0;
            }

            // We are currently at roughly INITIAL_OFFSET (set 25).
            // Move to set 28 for stopping.
            const targetSetIndex = 28;
            const targetY = -(ITEM_HEIGHT * prizes.length * targetSetIndex + winnerIndex * ITEM_HEIGHT) + 120;

            controls.start({
                y: targetY,
                transition: {
                    duration: 4.5, // Even longer spin
                    ease: [0.1, 0.9, 0.2, 1.0]
                }
            }).then(() => {
                // Animation complete
                hapticFeedback('success');
                if (onSpinComplete) onSpinComplete(prizes[winnerIndex]);

                // Reset position to middle (invisible jump) for next spin? 
                // We can do that when "Close" modal happens or just leave it.
                // If we leave it, next spin starts from set 53. Eventually we run out? 
                // With 100 sets, we have plenty. But resetting is cleaner.
                // Let's reset in the "Spin" start logic? No, unexpected jump.
                // For now, 100 sets is practically infinite for a session.

                // Confetti if it's not "Try Again"
                if (prizes[winnerIndex].name !== 'Try Again') {
                    confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 },
                        zIndex: 9999
                    });
                }
            });
        } else if (isSpinning) {
            // Start spinning indefinitely
            // We scroll from current position downwards rapidly
            controls.start({
                y: [INITIAL_OFFSET, INITIAL_OFFSET - (ITEM_HEIGHT * prizes.length * 10)], // Scroll 10 sets
                transition: {
                    duration: 2, // Fast loop base
                    ease: "linear",
                    repeat: Infinity
                }
            });
        }
    }, [isSpinning, winningPrizeId, controls, prizes, onSpinComplete, INITIAL_OFFSET]);

    return (
        <div className="relative w-full h-[400px] overflow-hidden bg-white/60 rounded-3xl border border-gray-200 backdrop-blur-md shadow-2xl">
            {/* Soft Gradient Overlay */}
            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-white/80 via-transparent to-white/80"></div>

            {/* Center Highlight Line (The "Winner" Zone) */}
            <div className="absolute top-1/2 left-0 right-0 h-[160px] -translate-y-1/2 bg-blue-50/50 border-y border-blue-100 z-0 shadow-[0_0_30px_rgba(59,130,246,0.1)]"></div>

            <motion.div
                className={clsx(
                    "flex flex-col items-center cursor-grab active:cursor-grabbing touch-none select-none relative z-20",
                    isSpinning && "cursor-default"
                )}
                animate={controls}
                initial={{ y: INITIAL_OFFSET }}
                drag={!isSpinning && winningPrizeId === undefined ? "y" : false}
                dragConstraints={{
                    top: -ITEM_HEIGHT * (repeatedPrizes.length - 5), // Allow scrolling almost to bottom end
                    bottom: 0 // Allow scrolling almost to top end
                }}
                dragElastic={0.1}
                dragMomentum={true}
                onDragStart={() => {
                    // Optional: pause any running animations if needed
                }}
            >
                {repeatedPrizes.map((prize, index) => (
                    <div
                        key={`${prize.id}-${index}`}
                        className="h-[160px] w-full flex flex-col items-center justify-center p-4"
                    >
                        <div className={clsx(
                            "w-28 h-28 rounded-2xl bg-white p-2 shadow-lg border border-gray-100",
                            "flex items-center justify-center relative overflow-hidden group"
                        )}>
                            {/* Glow effect backend */}
                            <div className="absolute inset-0 bg-blue-100/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                            {prize.image ? (
                                <img src={prize.image} alt={prize.name} loading="lazy" className="w-full h-full object-cover rounded-xl relative z-10" />
                            ) : (
                                <span className="text-4xl filter drop-shadow-sm">🎁</span>
                            )}
                        </div>
                        <span className="mt-2 text-gray-800 font-black text-lg tracking-wide">{prize.name}</span>
                        {prize.description && <span className="text-xs text-gray-500 font-medium">{prize.description}</span>}
                    </div>
                ))}
            </motion.div>
        </div>
    );
};
