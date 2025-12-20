"use client";

import { Camera, Upload, RefreshCw } from "lucide-react";

interface UploadComponentProps {
    onImageAction: (image: string) => void;
    currentImage: string | null;
}

export function UploadComponent({ onImageAction, currentImage }: UploadComponentProps) {
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    let finalDataUrl = event.target?.result as string;

                    // Auto-Crop Logic: If Landscape, crop to center 3:4
                    if (img.width > img.height) {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');

                        if (ctx) {
                            // Target Aspect Ratio 3:4 (0.75)
                            const targetAspectRatio = 3 / 4;

                            // Calculate dimensions
                            // We maximize height (since source is landscape, height is the constraining factor)
                            const targetHeight = img.height;
                            const targetWidth = img.height * targetAspectRatio;

                            canvas.width = targetWidth;
                            canvas.height = targetHeight;

                            // Calculate center start position
                            const startX = (img.width - targetWidth) / 2;
                            const startY = 0; // Top is 0 since we use full height

                            // Draw cropped image
                            ctx.drawImage(img, startX, startY, targetWidth, targetHeight, 0, 0, targetWidth, targetHeight);
                            finalDataUrl = canvas.toDataURL('image/jpeg', 0.95);
                            console.log("Auto-cropped landscape image to portrait.");
                        }
                    }

                    onImageAction(finalDataUrl);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    // If image is already selected, show preview with option to change
    if (currentImage) {
        return (
            <div className="w-full h-full relative group bg-black flex items-center justify-center overflow-hidden">
                {/* Reverting to object-contain to ensure full visibility as per latest user feedback regarding 'position' issues with cover */}
                <img src={currentImage} alt="User" className="max-w-full max-h-full object-contain" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <button
                        onClick={() => onImageAction("")} // Reset triggers re-selection logic if needed, or we just handle it here
                        className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-full flex items-center gap-2 hover:bg-salon-gold hover:text-black transition-all"
                    >
                        <RefreshCw className="w-5 h-5" /> 사진 변경하기
                    </button>
                    {/* Hidden input to allow direct re-upload if preferred */}
                    <label className="ml-4 cursor-pointer bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-full flex items-center gap-2 hover:bg-salon-gold hover:text-black transition-all">
                        <Upload className="w-5 h-5" /> 다시 업로드
                        <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-salon-charcoal to-salon-black">
            <div className="space-y-12 animate-in fade-in zoom-in duration-500">
                <div className="space-y-4">
                    <div className="w-20 h-20 mx-auto rounded-full bg-salon-gold/10 flex items-center justify-center border border-salon-gold/30">
                        <Camera className="w-10 h-10 text-salon-gold" />
                    </div>
                    <h2 className="text-2xl font-display font-medium text-white">사진 촬영 또는 업로드</h2>
                    <p className="text-gray-400 max-w-xs mx-auto text-sm leading-relaxed">
                        정확한 스타일링을 위해<br />
                        얼굴이 잘 보이는 정면 사진을 사용해주세요.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full max-w-sm mx-auto">
                    <label className="cursor-pointer flex flex-col items-center justify-center h-32 bg-white/5 border border-white/10 rounded-xl hover:border-salon-gold hover:bg-salon-gold/5 transition-all group">
                        <Camera className="w-8 h-8 mb-2 text-gray-300 group-hover:text-salon-gold transition-colors" />
                        <span className="text-sm font-medium text-gray-300 group-hover:text-white">카메라</span>
                        <input type="file" accept="image/*" capture="user" className="hidden" onChange={handleFileUpload} />
                    </label>

                    <label className="cursor-pointer flex flex-col items-center justify-center h-32 bg-white/5 border border-white/10 rounded-xl hover:border-salon-gold hover:bg-salon-gold/5 transition-all group">
                        <Upload className="w-8 h-8 mb-2 text-gray-300 group-hover:text-salon-gold transition-colors" />
                        <span className="text-sm font-medium text-gray-300 group-hover:text-white">업로드</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                </div>
            </div>
        </div>
    );
}
