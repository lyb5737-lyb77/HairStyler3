"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/store/useUserStore";
import { UploadComponent } from "@/features/hair-fitting/UploadComponent";
import { StyleSelector } from "@/features/hair-fitting/StyleSelector";
import { ResultComponent } from "@/features/hair-fitting/ResultComponent";
import { Scissors, LogOut } from "lucide-react";
import { generateHairStyle, generateHairColor, recommendHairStyle } from "@/services/ai/hairStylingService";
import { StylePreviewComponent } from "@/features/hair-fitting/StylePreviewComponent";
import { ChangePasswordModal } from "@/components/ChangePasswordModal";
import { GuideModal } from "@/features/hair-fitting/GuideModal";

// ... existing imports

export default function FittingPage() {
    const [sessionKey, setSessionKey] = useState(0); // Key to force-remount components on reset
    const [userImage, setUserImage] = useState<string | null>(null);
    const [selectedStyle, setSelectedStyle] = useState<any | null>(null);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [resultDescription, setResultDescription] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // Mobile & Guide State
    const [isMobile, setIsMobile] = useState(false);
    const [mobileStep, setMobileStep] = useState(1); // 1: Upload, 2: Style, 3: Preview/Execute, 4: Result
    const [showGuide, setShowGuide] = useState(false);

    const { credits, isAuthenticated, isLoading, user, userData, logout } = useUserStore();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isLoading, isAuthenticated, router]);

    // Check Screen Size & Guide Preference
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);

        // Check Guide Preference
        const guideSeen = localStorage.getItem('hairStyler_guide_seen');
        if (!guideSeen) {
            setShowGuide(true);
        }

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const handleCloseGuide = () => {
        setShowGuide(false);
    };

    const handleDontShowGuide = () => {
        localStorage.setItem('hairStyler_guide_seen', 'true');
        setShowGuide(false);
    };

    const handleLogout = async () => {
        await logout();
        router.push("/login");
    };

    if (isLoading) {
        return <div className="h-screen bg-salon-black text-white flex items-center justify-center">Loading...</div>;
    }

    if (!isAuthenticated) {
        return null; // Will redirect
    }

    const handleImageUploaded = (image: string) => {
        setUserImage(image);
        setResultImage(null);
        setResultDescription(null);
        setSelectedStyle(null);
        if (isMobile) setMobileStep(2);
    };

    // Step 1: Just Select Style -> Show Preview
    const handleStyleSelected = (style: any) => {
        setSelectedStyle(style);
        setResultImage(null);
        setResultDescription(null);
        if (isMobile) setMobileStep(3);
    };

    // Step 2: User Clicks "AI Execution" -> Run AI
    // Step 2: User Clicks "AI Execution" -> Run AI
    const handleGenerate = async () => {
        console.log("[FittingPage] handleGenerate triggered");
        // Check requirement based on mode
        const mode = selectedStyle?.mode || 'style_transfer';

        if (!userImage) return;

        // Validation per mode
        if (mode === 'style_transfer' && !selectedStyle?.finalStyle) return;
        if (mode === 'recommendation' && (!selectedStyle?.recGender || !selectedStyle?.recAge)) return;
        if (mode === 'color_change' && !selectedStyle?.colorReference) return;

        setIsGenerating(true);
        try {
            console.log("[FittingPage] Calling AI Service...", mode);
            let result;

            if (mode === 'recommendation') {
                result = await recommendHairStyle(userImage, selectedStyle.recGender, selectedStyle.recAge);
            } else if (mode === 'color_change') {
                result = await generateHairColor(userImage, selectedStyle.colorReference, selectedStyle.colorDescription);
            } else {
                // Default Style Transfer
                result = await generateHairStyle(
                    userImage,
                    selectedStyle.finalStyle.description || selectedStyle.finalStyle.name,
                    'HIGH_QUALITY',
                    selectedStyle.finalStyle.imageUrl
                );
            }

            console.log("[FittingPage] AI Service Success. Result:", result);
            setResultImage(result.imageUrl);
            setResultDescription(result.description || null);
            if (isMobile) setMobileStep(4);
        } catch (error) {
            console.error("[FittingPage] Generation failed", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleReset = () => {
        // Full Reset
        setUserImage(null);
        setSelectedStyle(null);
        setResultImage(null);
        setResultDescription(null);
        setSessionKey(prev => prev + 1); // Increment key to force remount
        if (isMobile) setMobileStep(1);
    };

    const handleCancelStyle = () => {
        // Just deselect style
        setSelectedStyle(null);
        setResultImage(null);
        setResultDescription(null);
        if (isMobile) setMobileStep(2);
    };

    return (
        <div className="h-screen bg-salon-black text-white flex flex-col overflow-hidden">
            {/* Guide Modal */}
            {showGuide && (
                <GuideModal onClose={handleCloseGuide} onDontShowAgain={handleDontShowGuide} />
            )}

            {/* Header */}
            <header className="border-b border-white/10 bg-salon-charcoal/50 backdrop-blur-md z-50 flex-none h-16 flex items-center">
                <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-salon-gold rounded-lg flex items-center justify-center shadow-glow">
                            <Scissors className="w-5 h-5 text-black" />
                        </div>
                        <div>
                            <h1 className="text-lg font-display font-bold text-white">HairStyler<span className="text-salon-gold">3</span></h1>
                            <p className="text-[10px] text-gray-400">AI Professional Styling System</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:block text-xs text-gray-400">
                            {user?.email}
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 bg-black/30 rounded-full border border-white/10">
                            <span className="text-salon-gold font-bold font-mono text-sm">{credits}</span>
                        </div>

                        {/* Admin Link */}
                        {user?.email === 'lyb5737@gmail.com' && (
                            <button
                                onClick={() => router.push('/admin')}
                                className="px-3 py-1 bg-salon-gold/20 hover:bg-salon-gold/30 text-salon-gold text-xs rounded border border-salon-gold/50 transition-colors uppercase font-bold tracking-wider"
                            >
                                Admin
                            </button>
                        )}
                        <button
                            onClick={handleLogout}
                            className="p-2 text-gray-400 hover:text-white transition-colors"
                            title="로그아웃"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 container mx-auto px-4 py-4 overflow-hidden relative">
                {isMobile ? (
                    /* Mobile Layout: Wizard Steps */
                    <div className="h-full flex flex-col relative" key={sessionKey}>
                        {/* Step Indicator */}
                        <div className="flex items-center justify-between mb-4 px-2">
                            <div className={`h-1 flex-1 rounded-full mr-2 transition-all ${mobileStep >= 1 ? 'bg-salon-gold' : 'bg-gray-800'}`} />
                            <div className={`h-1 flex-1 rounded-full mr-2 transition-all ${mobileStep >= 2 ? 'bg-salon-gold' : 'bg-gray-800'}`} />
                            <div className={`h-1 flex-1 rounded-full mr-2 transition-all ${mobileStep >= 3 ? 'bg-salon-gold' : 'bg-gray-800'}`} />
                            <div className={`h-1 flex-1 rounded-full transition-all ${mobileStep >= 4 ? 'bg-salon-gold' : 'bg-gray-800'}`} />
                        </div>

                        <div className="flex-1 overflow-hidden relative bg-glass-panel rounded-2xl border border-white/5">
                            {mobileStep === 1 && (
                                <UploadComponent
                                    onImageAction={handleImageUploaded}
                                    currentImage={userImage}
                                />
                            )}
                            {mobileStep === 2 && (
                                <StyleSelector
                                    onComplete={handleStyleSelected}
                                />
                            )}
                            {mobileStep === 3 && selectedStyle && (
                                <StylePreviewComponent
                                    styleImage={selectedStyle.finalStyle?.imageUrl || userImage}
                                    onReset={handleCancelStyle}
                                    onGenerate={handleGenerate}
                                />
                            )}
                            {mobileStep === 4 && resultImage && (
                                <ResultComponent
                                    resultImage={resultImage}
                                    description={resultDescription}
                                    onReset={handleReset}
                                    onReselect={handleCancelStyle}
                                />
                            )}
                        </div>
                    </div>
                ) : (
                    /* Desktop/Tablet Layout: 2-Column Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full" key={sessionKey}>

                        {/* Left Panel: Upload -> Preview */}
                        <div className="h-full bg-glass-panel rounded-2xl border border-white/5 overflow-hidden relative flex flex-col">
                            {selectedStyle ? (
                                <StylePreviewComponent
                                    styleImage={selectedStyle.finalStyle?.imageUrl || userImage} // Use userImage as preview for Rec mode (Before state)
                                    onReset={handleCancelStyle}
                                    onGenerate={handleGenerate}
                                />
                            ) : (
                                <UploadComponent
                                    onImageAction={handleImageUploaded}
                                    currentImage={userImage}
                                />
                            )}
                        </div>

                        {/* Right Panel: Style Selector */}
                        <div className="h-full bg-glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col">
                            <StyleSelector
                                onComplete={handleStyleSelected}
                            />
                        </div>
                    </div>
                )}
            </main>

            {/* AI Generation Loading Overlay */}
            {isGenerating && (
                <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
                    <div className="w-24 h-24 relative mb-8">
                        <div className="absolute inset-0 border-4 border-salon-gold/30 rounded-full animate-ping"></div>
                        <div className="absolute inset-0 border-4 border-t-salon-gold rounded-full animate-spin"></div>
                        <Scissors className="absolute inset-0 m-auto text-salon-gold w-8 h-8 animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-white mb-2">AI Styling in Progress...</h2>
                    <p className="text-gray-400">당신의 새로운 스타일을 디자인하고 있습니다.</p>
                </div>
            )}

            {/* Force Password Change Modal */}
            {userData?.isFirstLogin && <ChangePasswordModal />}

            {/* Full Screen Result Modal (Desktop Only - Mobile handles it in wizard flow) */}
            {!isMobile && resultImage && userImage && (
                <div className="fixed inset-0 z-[100] bg-black animate-in fade-in duration-300">
                    <ResultComponent
                        resultImage={resultImage}
                        description={resultDescription}
                        onReset={handleReset}
                        onReselect={handleCancelStyle}
                    />
                </div>
            )}
        </div>
    );
}
