import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Trophy, Moon } from 'lucide-react';
import clsx from 'clsx';
import { GamesAPI } from '@/lib/api';

const TABS = [
    { id: 'all_time', label: 'All Time' },
    { id: 'weekly', label: 'Weekly' }, // Backend currently only supports general total_spins, essentially 'all_time'
];

const LeaderboardPage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('all_time');
    const [leaderboard, setLeaderboard] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setIsLoading(true);
            try {
                const res = await GamesAPI.getLeaderboard();
                setLeaderboard(res.data.top_spinners || []);
            } catch (error) {
                console.error("Error fetching leaderboard:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLeaderboard();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pt-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white shadow-sm border border-gray-100 text-gray-600">
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-lg font-bold tracking-wide text-gray-800">LEADERBOARD</span>
                <div className="w-9"></div> {/* Spacer */}
            </div>

            {/* Tabs */}
            <div className="flex bg-gray-200/50 p-1 rounded-xl mb-6">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={clsx(
                            "flex-1 py-2 rounded-lg text-sm font-bold transition-all shadow-sm",
                            activeTab === tab.id ? "bg-white text-gray-900 ring-1 ring-black/5" : "text-gray-500 hover:text-gray-700 hover:bg-white/50 shadow-none"
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="space-y-3 pb-24">
                {isLoading ? (
                    <div className="text-center py-10 text-gray-500">Loading...</div>
                ) : leaderboard.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">Hozircha reyting bo'sh</div>
                ) : (
                    leaderboard.map((user, index) => {
                        const rank = index + 1;
                        return (
                            <div
                                key={index}
                                className={clsx(
                                    "flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-[0.99] shadow-sm",
                                    rank <= 3 ? "bg-white border-blue-100" : "bg-white/50 border-gray-100"
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Avatar / Rank */}
                                    <div className="relative">
                                        {rank === 1 && <div className="absolute -top-1 -right-1 text-yellow-400 drop-shadow-sm"><Trophy size={14} fill="currentColor" /></div>}
                                        <div className={clsx(
                                            "w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-inner",
                                            rank === 1 ? "bg-yellow-50 text-yellow-600 border border-yellow-200" :
                                                rank === 2 ? "bg-gray-100 text-gray-600 border border-gray-300" :
                                                    rank === 3 ? "bg-orange-50 text-orange-600 border border-orange-200" :
                                                        "bg-gray-50 text-gray-400 border border-gray-100"
                                        )}>
                                            {rank <= 3 ? (
                                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} className="w-full h-full rounded-full" alt={user.username} />
                                            ) : (
                                                <span>{rank}</span>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className={clsx("font-bold text-sm", rank <= 3 ? "text-gray-900" : "text-gray-700")}>
                                            {user.full_name || user.username || "User"}
                                        </h3>
                                        <p className="text-xs text-blue-500 font-medium">{rank === 1 ? 'King' : ''}</p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <p className={clsx("font-black text-sm", rank <= 3 ? "text-blue-600" : "text-gray-500")}>
                                        {user.total_spins?.toLocaleString() || 0}
                                    </p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">TOTAL SPINS</p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Bottom Safe Area */}
            <div className="h-4"></div>
        </div>
    );
};

export default LeaderboardPage;
