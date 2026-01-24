import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Info, Trophy, Users, Copy, Check, Send, X, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { hapticFeedback, getTelegramUser } from '@/lib/telegram';
import { GamesAPI } from '@/lib/api';
import { toast } from 'sonner';

const FriendsPage = () => {
    const navigate = useNavigate();
    const [copied, setCopied] = useState(false);
    const [spinCount, setSpinCount] = useState(0);
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);

    // Get current user from Telegram WebApp
    const telegramUser = getTelegramUser ? getTelegramUser() : null;
    const botUsername = "pet_shopuz_bot"; // Your actual bot username
    const referralLink = telegramUser
        ? `https://t.me/${botUsername}?start=${telegramUser.id}`
        : `https://t.me/${botUsername}?start=ref_guest`;

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [walletRes, refsRes] = await Promise.all([
                GamesAPI.getWallet(),
                GamesAPI.getMyReferrals()
            ]);

            setSpinCount(walletRes.data.spins || 0);
            setReferrals(Array.isArray(refsRes.data) ? refsRes.data : []);

        } catch (error) {
            console.error("Error loading friends page:", error);
            // toast.error("Ma'lumotlarni yuklashda xatolik");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(referralLink);
        setCopied(true);
        hapticFeedback('success');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShare = () => {
        hapticFeedback('light');
        if (window.Telegram?.WebApp) {
            window.Telegram.WebApp.openTelegramLink(`https://t.me/share/url?url=${referralLink}&text=Menga qo'shil va bepul Spin yutib ol!`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-6 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 pt-4">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white shadow-sm border border-gray-100 text-gray-600 hover:bg-gray-100 transition-colors">
                    <ChevronLeft className="w-6 h-6" />
                </button>

                {/* Balance Display (Spins Only) */}
                <div className="flex items-center gap-2 px-4 py-1.5 bg-white rounded-full border border-gray-200 shadow-sm animate-fade-in">
                    <div className="w-5 h-5 flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full text-[10px] text-white font-bold shadow-sm">
                        S
                    </div>
                    <span className="font-bold text-sm text-gray-700">{spinCount} Spins</span>
                </div>

                <div className="w-10"></div>
            </div>

            {/* Title */}
            <div className="mb-8">
                <h1 className="text-3xl font-black mb-2 text-gray-900">Do'stlar</h1>
                <p className="text-gray-500 text-sm font-medium">Do'stlarni taklif qiling va bepul Spin oling!</p>
            </div>

            {/* List Header */}
            <div className="flex justify-between items-center mb-4 px-1">
                <span className="text-xs font-bold text-gray-400 tracking-wider uppercase">Sizning Referallaringiz</span>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mr-1 border border-blue-100">
                    {referrals.length} Jami
                </span>
            </div>

            {/* Referral List */}
            <div className="flex-1 space-y-3 overflow-y-auto mb-6">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-10 opacity-50">
                        <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mb-2" />
                        <p className="text-xs font-medium">Yuklanmoqda...</p>
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
                        <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">Hali hech kimni taklif qilmadingiz</p>
                        <p className="text-xs text-gray-400 mt-1">Havolani ulashing va birinchi do'stingizni chaqiring!</p>
                    </div>
                ) : (
                    referrals.map((user, index) => (
                        <div key={user.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                            <div className="flex items-center gap-3">
                                <div className={clsx(
                                    "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-inner uppercase",
                                    index % 2 === 0 ? "bg-blue-100 text-blue-600" : "bg-indigo-100 text-indigo-600"
                                )}>
                                    {user.name ? user.name.substring(0, 2) : '??'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-gray-900">{user.name || 'Noma\'lum'}</h3>
                                    <p className="text-[10px] text-gray-400 font-medium uppercase">{user.joined}</p>
                                </div>
                            </div>
                            <div className="px-3 py-1 bg-green-50 rounded-lg flex items-center gap-1 border border-green-100">
                                <span className="text-xs">🎰</span>
                                <span className="text-xs font-bold text-green-600">+{user.reward} Spin</span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer Actions */}
            <div className="pt-6 border-t border-gray-200">
                <p className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-3 px-1">Referal Havolangiz</p>

                <div className="flex items-center gap-2 mb-4">
                    <div className="flex-1 bg-gray-100 h-12 rounded-xl flex items-center px-4 border border-gray-200">
                        <span className="text-gray-600 text-xs truncate font-medium font-mono">{referralLink}</span>
                    </div>
                    <button
                        onClick={handleCopy}
                        className={clsx(
                            "w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-sm",
                            copied ? "bg-green-500 text-white shadow-green-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                        )}
                    >
                        {copied ? <Check size={20} /> : <Copy size={20} />}
                    </button>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleShare}
                        className="flex-1 h-14 bg-white border-2 border-gray-100 text-gray-900 font-bold text-base rounded-2xl shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-transform hover:bg-gray-50"
                    >
                        Linkni Ulashish
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex-1 h-14 bg-[#2AABEE] text-white font-bold text-base rounded-2xl shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-95 transition-transform hover:brightness-105"
                    >
                        <Send size={18} />
                        Telegram
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FriendsPage;
