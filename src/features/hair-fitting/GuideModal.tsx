import { useState } from "react";
import { Camera, Scissors, Sparkles, X, Check } from "lucide-react";

interface GuideModalProps {
    onClose: () => void;
    onDontShowAgain: () => void;
}

export function GuideModal({ onClose, onDontShowAgain }: GuideModalProps) {
    const [dontShow, setDontShow] = useState(false);

    const handleConfirm = () => {
        if (dontShow) {
            onDontShowAgain();
        } else {
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-[#111] border border-white/10 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl flex flex-col">

                {/* Header */}
                <div className="bg-salon-gold/10 p-6 text-center border-b border-white/5">
                    <h2 className="text-xl font-display font-bold text-salon-gold mb-1">
                        환영합니다!
                    </h2>
                    <p className="text-xs text-gray-400">
                        AI 헤어스타일러 사용 방법을 안내해 드립니다.
                    </p>
                </div>

                {/* Steps */}
                <div className="p-6 space-y-6">

                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center shrink-0 border border-gray-700">
                            <Camera className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm mb-1">1. 사진 촬영 / 업로드</h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                                정면 얼굴이 잘 보이는 사진을 촬영하거나 앨범에서 선택해 주세요.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center shrink-0 border border-gray-700">
                            <Scissors className="w-5 h-5 text-salon-gold" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm mb-1">2. 헤어스타일 선택</h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                                원하는 길이, 뱅(앞머리), 펌 스타일 등 다양한 모델 중 하나를 선택하세요.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center shrink-0 border border-gray-700">
                            <Sparkles className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm mb-1">3. AI 스타일 합성</h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                                'AI 실행' 버튼을 누르면 내 사진에 선택한 헤어스타일이 자연스럽게 적용됩니다.
                            </p>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 bg-white/5 border-t border-white/5">
                    <button
                        onClick={handleConfirm}
                        className="w-full bg-salon-gold hover:bg-yellow-500 text-black font-bold py-3 rounded-xl transition-colors mb-3 flex items-center justify-center gap-2"
                    >
                        스타일링 시작하기 <Check className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-center gap-2">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${dontShow ? 'bg-salon-gold border-salon-gold' : 'border-gray-500 bg-transparent'}`}>
                                {dontShow && <Check className="w-3 h-3 text-black" />}
                            </div>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={dontShow}
                                onChange={(e) => setDontShow(e.target.checked)}
                            />
                            <span className={`text-xs ${dontShow ? 'text-white' : 'text-gray-500'} group-hover:text-white transition-colors`}>
                                다시 보지 않기
                            </span>
                        </label>
                    </div>
                </div>

            </div>
        </div>
    );
}
