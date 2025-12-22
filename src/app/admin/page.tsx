"use client";

import { useState, useEffect } from "react";
import { useUserStore } from "@/store/useUserStore";
import { useRouter } from "next/navigation";
import { collection, query, getDocs, updateDoc, doc, setDoc, getDoc, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, Users, Settings, Image as ImageIcon, Search, Save, AlertTriangle, CheckCircle } from "lucide-react";
import Link from 'next/link';
import { SystemPromptManager } from "@/features/admin/SystemPromptManager";
import { MessageSquare } from "lucide-react";

// Types
interface UserData {
    id: string;
    email: string;
    credits: number;
    role: string;
    createdAt: number;
}

interface AppSettings {
    signup_credit: number;
    fitting_cost: number;
    email_cost: number;
    download_cost: number;
}

const DEFAULT_SETTINGS: AppSettings = {
    signup_credit: 10,
    fitting_cost: 2,
    email_cost: 2,
    download_cost: 1
};

export default function AdminPage() {
    const { user, isAdmin, isLoading } = useUserStore();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'users' | 'styles' | 'settings' | 'prompts'>('users');

    // User Management State
    const [users, setUsers] = useState<UserData[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [editingUser, setEditingUser] = useState<string | null>(null);
    const [editCreditValue, setEditCreditValue] = useState<string>("0");

    // Settings State
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
    const [isSavingSettings, setIsSavingSettings] = useState(false);

    // Auth Check
    useEffect(() => {
        if (!isLoading && !isAdmin) {
            router.push('/');
        }
    }, [isAdmin, isLoading, router]);

    // Fetch Users Realtime
    useEffect(() => {
        if (activeTab === 'users' && isAdmin) {
            const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const userList: UserData[] = [];
                snapshot.forEach((doc) => {
                    userList.push({ id: doc.id, ...doc.data() } as UserData);
                });
                setUsers(userList);
            });
            return () => unsubscribe();
        }
    }, [activeTab, isAdmin]);

    // Fetch Settings
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const ref = doc(db, "settings", "global");
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    setSettings(snap.data() as AppSettings);
                } else {
                    // Initialize if missing
                    await setDoc(ref, DEFAULT_SETTINGS);
                    setSettings(DEFAULT_SETTINGS);
                }
            } catch (err) {
                console.error("Failed to load settings:", err);
            }
        };
        if (isAdmin) fetchSettings();
    }, [isAdmin]);

    // Handlers
    const handleUpdateCredits = async (userId: string) => {
        const newCredits = parseInt(editCreditValue);
        if (isNaN(newCredits)) {
            alert("유효한 숫자를 입력해주세요.");
            return;
        }

        try {
            await updateDoc(doc(db, "users", userId), {
                credits: newCredits
            });
            setEditingUser(null);
        } catch (error) {
            console.error("Error updating credits:", error);
            alert("크레딧 업데이트 실패");
        }
    };

    const handleSaveSettings = async () => {
        setIsSavingSettings(true);
        try {
            await setDoc(doc(db, "settings", "global"), settings);
            alert("설정이 저장되었습니다.");
        } catch (error) {
            console.error("Settings save failed:", error);
            alert("설정 저장 실패");
        } finally {
            setIsSavingSettings(false);
        }
    };

    const handleSettingChange = (field: keyof AppSettings, value: string) => {
        setSettings(prev => ({
            ...prev,
            [field]: parseInt(value) || 0
        }));
    };

    if (isLoading || !isAdmin) {
        return (
            <div className="min-h-screen bg-salon-black flex items-center justify-center text-white">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-salon-gold"></div>
            </div>
        );
    }

    const filteredUsers = users.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="min-h-screen bg-salon-black text-white font-sans selection:bg-salon-gold selection:text-black">
            {/* Header */}
            <header className="bg-black/50 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/fitting" className="text-gray-400 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="text-xl font-display font-bold text-white">관리자 대시보드</h1>
                        <span className="px-2 py-0.5 rounded-full bg-salon-gold/20 text-salon-gold text-xs font-mono uppercase tracking-wider">
                            Super User
                        </span>
                    </div>
                    <div className="text-sm text-gray-400">
                        {user?.email}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'users' ? 'text-salon-gold' : 'text-gray-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" /> 사용자 관리
                        </div>
                        {activeTab === 'users' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-salon-gold" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('styles')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'styles' ? 'text-salon-gold' : 'text-gray-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" /> 스타일 모델
                        </div>
                        {activeTab === 'styles' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-salon-gold" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'settings' ? 'text-salon-gold' : 'text-gray-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <Settings className="w-4 h-4" /> 시스템 설정
                        </div>
                        {activeTab === 'settings' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-salon-gold" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('prompts')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'prompts' ? 'text-salon-gold' : 'text-gray-400 hover:text-white'}`}
                    >
                        <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" /> AI 프롬프트 관리
                        </div>
                        {activeTab === 'prompts' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-salon-gold" />}
                    </button>
                </div>

                {/* Content Area */}
                <div className="bg-[#111] border border-white/5 rounded-2xl p-6 min-h-[600px]">

                    {/* User Management Tab */}
                    {activeTab === 'users' && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold">가입된 사용자 목록</h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        type="text"
                                        placeholder="이메일 검색..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm w-64 focus:outline-none focus:border-salon-gold"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-white/5">
                                            <th className="pb-3 pl-4">이메일</th>
                                            <th className="pb-3">권한 (Role)</th>
                                            <th className="pb-3">가입일</th>
                                            <th className="pb-3">보유 크레딧</th>
                                            <th className="pb-3 text-right pr-4">관리</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm text-gray-300">
                                        {filteredUsers.map((u) => (
                                            <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="py-4 pl-4 font-medium text-white">{u.email}</td>
                                                <td className="py-4">
                                                    <span className={`px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                                                        {u.role === 'admin' ? '관리자' : '사용자'}
                                                    </span>
                                                </td>
                                                <td className="py-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                                                <td className="py-4">
                                                    {editingUser === u.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="number"
                                                                className="w-20 bg-black border border-salon-gold rounded px-2 py-1 text-white focus:outline-none"
                                                                value={editCreditValue}
                                                                onChange={(e) => setEditCreditValue(e.target.value)}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span className="font-mono text-salon-gold">{u.credits} C</span>
                                                    )}
                                                </td>
                                                <td className="py-4 text-right pr-4">
                                                    {editingUser === u.id ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                onClick={() => handleUpdateCredits(u.id)}
                                                                className="text-green-400 hover:text-green-300 text-xs bg-green-400/10 px-2 py-1 rounded"
                                                            >
                                                                저장
                                                            </button>
                                                            <button
                                                                onClick={() => setEditingUser(null)}
                                                                className="text-gray-400 hover:text-white text-xs px-2 py-1"
                                                            >
                                                                취소
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setEditingUser(u.id);
                                                                setEditCreditValue(u.credits.toString());
                                                            }}
                                                            className="text-gray-400 hover:text-salon-gold text-xs underline underline-offset-4"
                                                        >
                                                            크레딧 수정
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredUsers.length === 0 && (
                                    <div className="text-center py-10 text-gray-500">
                                        사용자를 찾을 수 없습니다.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Style Management Tab (Placeholder) */}
                    {activeTab === 'styles' && (
                        <div className="text-center py-20">
                            <ImageIcon className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                            <h3 className="text-xl text-gray-300 font-medium mb-2">스타일 모델 관리</h3>
                            <p className="text-gray-500">기능 준비 중: 스타일 레퍼런스 이미지 업로드 기능</p>
                        </div>
                    )}

                    {/* Settings Tab */}
                    {activeTab === 'settings' && (
                        <div className="max-w-md">
                            <h2 className="text-xl font-semibold mb-6">시스템 비용/지급 설정</h2>
                            {/* ... existing settings content ... */}
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">신규 회원가입 지급 크레딧</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            value={settings.signup_credit}
                                            onChange={(e) => handleSettingChange('signup_credit', e.target.value)}
                                            className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full focus:border-salon-gold outline-none transition-colors"
                                        />
                                        <span className="text-gray-500 text-sm">Credits</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">AI 헤어 피팅 소모 비용</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            value={settings.fitting_cost}
                                            onChange={(e) => handleSettingChange('fitting_cost', e.target.value)}
                                            className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full focus:border-salon-gold outline-none transition-colors"
                                        />
                                        <span className="text-gray-500 text-sm">Credits</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">이메일 전송 소모 비용</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            value={settings.email_cost}
                                            onChange={(e) => handleSettingChange('email_cost', e.target.value)}
                                            className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full focus:border-salon-gold outline-none transition-colors"
                                        />
                                        <span className="text-gray-500 text-sm">Credits</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">이미지 다운로드 소모 비용</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="number"
                                            value={settings.download_cost}
                                            onChange={(e) => handleSettingChange('download_cost', e.target.value)}
                                            className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full focus:border-salon-gold outline-none transition-colors"
                                        />
                                        <span className="text-gray-500 text-sm">Credits</span>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-white/10">
                                    <button
                                        onClick={handleSaveSettings}
                                        disabled={isSavingSettings}
                                        className="w-full bg-salon-gold text-black font-bold py-3 rounded-lg hover:bg-white transition-colors flex items-center justify-center gap-2"
                                    >
                                        {isSavingSettings ? (
                                            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                        설정 저장하기
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Prompts Tab */}
                    {activeTab === 'prompts' && (
                        <SystemPromptManager />
                    )}
                </div>
            </main>
        </div>
    );
}
