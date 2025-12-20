import Image from "next/image";
import { RotateCcw, Zap } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";

interface StylePreviewComponentProps {
    styleImage: string;
    onReset: () => void;
    onGenerate: () => void;
}

export function StylePreviewComponent({ styleImage, onReset, onGenerate }: StylePreviewComponentProps) {
    const { deductCredit, credits } = useUserStore();

    const handleGenerate = async () => {
        if (credits < 2) {
            alert("크레딧이 부족합니다. (필요: 2)");
            return;
        }

        const success = await deductCredit(2);
        if (success) {
            onGenerate();
        } else {
            alert("크레딧 차감에 실패했습니다.");
        }
    };

    return (
        <div className="w-full h-full flex flex-col relative bg-gradient-to-b from-salon-charcoal to-salon-black">
            {/* Header / Toolbar Removed as per request */}

            {/* Main Image Area - Model Photo Large */}
            <div className="flex-1 relative bg-black/50">
                <div className="absolute inset-0 flex items-center justify-center p-8">
                    <Image
                        src={styleImage}
                        alt="Selected Style"
                        fill
                        className="object-contain shadow-2xl drop-shadow-2xl rounded-xl"
                        priority
                        unoptimized
                    />

                    <div className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-6 z-10">
                        <span className="inline-block px-4 py-2 bg-black/60 backdrop-blur-md rounded-full text-white text-sm font-medium border border-white/10 mb-2">
                            Selected Style Preview
                        </span>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={onReset}
                                className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl font-medium border border-white/20 hover:bg-white/20 transition-all"
                            >
                                <RotateCcw className="w-5 h-5" /> 취소
                            </button>

                            <button
                                onClick={handleGenerate}
                                className="flex items-center gap-2 px-8 py-3 bg-salon-gold text-black rounded-xl font-bold text-lg hover:bg-white transition-all shadow-[0_0_20px_rgba(255,215,0,0.3)] hover:scale-105 active:scale-95"
                            >
                                <Zap className="w-5 h-5" /> AI 실행 (Execution)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
