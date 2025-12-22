"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Users, Palette, ChevronRight, RotateCcw, Sparkles } from "lucide-react";
import Image from "next/image";

// --- Types ---
export type MainCategory = 'male' | 'female' | 'color' | 'recommend';
export type AgeGroup = '20s' | '30s' | '40s' | '50s' | '60s';
export type Mode = 'style_transfer' | 'recommendation' | 'color_change';

export interface HairstyleModel {
    id: string;
    name: string;
    imageUrl: string;
    description: string;
}

export interface HairstyleSelection {
    mode: Mode;
    mainCategory: MainCategory | null;

    // Style Transfer Data
    ageGroup?: AgeGroup | null;
    category?: string | null;
    detail?: string | null;
    finalStyle?: HairstyleModel | null;

    // Recommendation Data
    recGender?: 'male' | 'female';
    recAge?: AgeGroup;

    // Color Data
    colorReference?: string;
    colorDescription?: string;
}

interface StyleSelectorProps {
    onComplete: (selection: HairstyleSelection) => void;
}

// --- Data ---
// Reusing/Expanding previous data. 
// Note: Ideally this should remain consistent with previous implementation's data.
// Helper for generating models
const generateModels = (idPrefix: string, path: string, filePrefix: string, count: number, namePrefix: string) =>
    Array.from({ length: count }, (_, i) => ({
        id: `${idPrefix}-${i + 1}`,
        name: `${namePrefix} ${i + 1}`,
        imageUrl: `${path}/${filePrefix}_style${String(i + 1).padStart(2, '0')}.png`,
        description: namePrefix
    }));

const hairstyleModels: Record<string, HairstyleModel[]> = {
    // Male 20s
    'male-20s-short-crop': generateModels('m-20-sc', '/images/samples/hairSample/man/shot', 'shot', 15, 'Short/Crop'),
    'male-20s-dandy-natural': generateModels('m-20-dn', '/images/samples/hairSample/man/dandy', 'dandy', 15, 'Dandy/Natural'),
    'male-20s-parting-pomade': generateModels('m-20-pp', '/images/samples/hairSample/man/parted', 'parted', 15, 'Parting/Pomade'),
    'male-20s-trend-long': generateModels('m-20-tl', '/images/samples/hairSample/man/trend', 'trend', 15, 'Trend/Long'),

    // Female 20s Bangs
    'female-20s-bangs-fullbang': generateModels('f-20-b-fb', '/images/samples/hairSample/woman/bangs/fullbang', 'fullbang', 15, 'Full Bang'),
    'female-20s-bangs-nobang': generateModels('f-20-b-nb', '/images/samples/hairSample/woman/bangs/nobang', 'nobang', 15, 'No Bang'),
    'female-20s-bangs-seethrough': generateModels('f-20-b-sb', '/images/samples/hairSample/woman/bangs/seethrough', 'seethrough', 15, 'Seethrough'),
    'female-20s-bangs-sidebang': generateModels('f-20-b-sd', '/images/samples/hairSample/woman/bangs/sidebang', 'sidebang', 15, 'Side Bang'),

    // Female 20s Length
    'female-20s-length-long': generateModels('f-20-l-lg', '/images/samples/hairSample/woman/Length/Long', 'long', 15, 'Long'),
    'female-20s-length-medium': generateModels('f-20-l-md', '/images/samples/hairSample/woman/Length/Medium', 'medium', 15, 'Medium'),
    'female-20s-length-short': generateModels('f-20-l-sh', '/images/samples/hairSample/woman/Length/short', 'short', 15, 'Short'),
    'female-20s-length-bob': generateModels('f-20-l-bb', '/images/samples/hairSample/woman/Length/Bob', 'bob', 15, 'Bob'),

    // Female 20s Perm
    'female-20s-perm-c_curl': generateModels('f-20-p-cc', '/images/samples/hairSample/woman/perm/c_curl', 'c_curl', 15, 'C-Curl'),
    'female-20s-perm-hippie': generateModels('f-20-p-hp', '/images/samples/hairSample/woman/perm/hippie', 'hippie', 15, 'Hippie'),
    'female-20s-perm-straight': generateModels('f-20-p-st', '/images/samples/hairSample/woman/perm/straight', 'straight', 15, 'Straight'),
    'female-20s-perm-wavy': generateModels('f-20-p-wv', '/images/samples/hairSample/woman/perm/wavy', 'wavy', 15, 'Wavy'),

    // Color Presets (Real Data)
    'color-natural-brown': Array.from({ length: 15 }, (_, i) => ({
        id: `c-n-b-${i + 1}`,
        name: `Natural Brown ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/natural/natural_style${String(i + 1).padStart(2, '0')}.png`,
        description: 'Natural Brown Style'
    })),
    'color-cool-tone': Array.from({ length: 15 }, (_, i) => ({
        id: `c-c-t-${i + 1}`,
        name: `Ash/Cool ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/cool/cool_style${String(i + 1).padStart(2, '0')}.png`,
        description: 'Cool Tone Style'
    })),
    'color-warm-tone': Array.from({ length: 15 }, (_, i) => ({
        id: `c-w-t-${i + 1}`,
        name: `Warm/Red ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/warm/warm_style${String(i + 1).padStart(2, '0')}.png`,
        description: 'Warm Tone Style'
    })),
    'color-bleach-design': Array.from({ length: 15 }, (_, i) => ({
        id: `c-b-d-${i + 1}`,
        name: `Bleach/Design ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/bleach/bleach_style${String(i + 1).padStart(2, '0')}.png`,
        description: 'Bleach Design Style'
    })),
};

// Component
export function StyleSelector({ onComplete }: StyleSelectorProps) {
    const [selection, setSelection] = useState<HairstyleSelection>({
        mode: 'style_transfer', // Default, but will change based on MainCategory
        mainCategory: null,
        ageGroup: null,
        category: null,
        detail: null,
        finalStyle: null,
        recGender: undefined,
        recAge: undefined
    });

    const handleReset = () => {
        setSelection({
            mode: 'style_transfer',
            mainCategory: null,
            ageGroup: null,
            category: null,
            detail: null,
            finalStyle: null,
            recGender: undefined,
            recAge: undefined
        });
    };

    // --- 1. Main Category Select ---
    const handleMainCategorySelect = (mainCategory: MainCategory) => {
        let mode: Mode = 'style_transfer';
        if (mainCategory === 'recommend') mode = 'recommendation';
        if (mainCategory === 'color') mode = 'color_change';

        setSelection({
            ...selection,
            mainCategory,
            mode,
            ageGroup: null,
            category: null,
            detail: null,
            recGender: undefined,
            recAge: undefined
        });
    };

    // --- Recommendation Flow ---
    const handleRecGenderSelect = (gender: 'male' | 'female') => {
        setSelection({ ...selection, recGender: gender });
    };

    const handleRecAgeSelect = (age: AgeGroup) => {
        const updated = { ...selection, recAge: age };
        setSelection(updated);
        // Auto-complete if flow is done? Or wait for button?
        // User asked for "Select Gender, Age -> Send".
        // Let's providing a "Recommendation Start" button.
    };

    const triggerRecommendation = () => {
        if (selection.recGender && selection.recAge) {
            onComplete(selection);
        }
    };

    // --- Style Transfer Flow ---
    const handleAgeSelect = (ageGroup: AgeGroup) => {
        setSelection({ ...selection, ageGroup, category: null, detail: null });
    };

    const handleCategorySelect = (category: string) => {
        setSelection({ ...selection, category, detail: null });
    };

    const handleDetailSelect = (detail: string) => {
        setSelection({ ...selection, detail });
    };

    const handleStyleSelect = (style: HairstyleModel) => {
        // If mode is Style Transfer
        if (selection.mode === 'style_transfer') {
            const final = { ...selection, finalStyle: style };
            setSelection(final);
            onComplete(final);
        }
        // If mode is Color
        else if (selection.mode === 'color_change') {
            // Treat the "model" as the color reference
            const final = {
                ...selection,
                colorReference: style.imageUrl,
                colorDescription: style.name, // Pass the name (e.g., Natural Brown 1)
                finalStyle: style
            };
            setSelection(final);
            onComplete(final);
        }
    };


    // --- Render Logic ---
    return (
        <div className="h-full flex flex-col p-4 bg-[#0a0a0c]">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-2">
                <div>
                    <h2 className="text-lg font-display font-bold text-white mb-0.5">
                        {selection.mode === 'recommendation' ? 'AI 추천' :
                            selection.mode === 'color_change' ? '헤어 컬러' : '스타일 선택'}
                    </h2>
                    <p className="text-[10px] text-gray-500">
                        {selection.mode === 'recommendation' ? '성별과 연령을 선택하세요.' : '원하는 옵션을 선택하세요.'}
                    </p>
                </div>
                {selection.mainCategory && (
                    <button onClick={handleReset} className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-salon-gold transition-colors px-2 py-1 rounded-full border border-white/10 hover:bg-white/5">
                        <RotateCcw className="w-3 h-3" /> 처음으로
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                <AnimatePresence mode="wait">

                    {/* Level 0: Main Menu */}
                    {!selection.mainCategory && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-3">
                            <CategoryCard icon={<User />} label="남성 스타일" onClick={() => handleMainCategorySelect('male')} />
                            <CategoryCard icon={<Users />} label="여성 스타일" onClick={() => handleMainCategorySelect('female')} />
                            <CategoryCard icon={<Palette />} label="헤어 컬러" onClick={() => handleMainCategorySelect('color')} />
                            <CategoryCard icon={<Sparkles />} label="AI 추천 헤어" onClick={() => handleMainCategorySelect('recommend')} highlight />
                        </motion.div>
                    )}

                    {/* RECOMMENDATION MODE */}
                    {selection.mainCategory === 'recommend' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                            {/* Gender */}
                            <div className="space-y-2">
                                <StepHeader number="1" title="성별 선택" />
                                <div className="grid grid-cols-2 gap-2">
                                    <TextCard label="남성" selected={selection.recGender === 'male'} onClick={() => handleRecGenderSelect('male')} />
                                    <TextCard label="여성" selected={selection.recGender === 'female'} onClick={() => handleRecGenderSelect('female')} />
                                </div>
                            </div>

                            {/* Age */}
                            {selection.recGender && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                                    <StepHeader number="2" title="연령대 선택" />
                                    <div className="grid grid-cols-3 gap-2">
                                        {['20s', '30s', '40s', '50s', '60s'].map(age => (
                                            <TextCard
                                                key={age}
                                                label={age.replace('s', '대')}
                                                selected={selection.recAge === age}
                                                onClick={() => handleRecAgeSelect(age as AgeGroup)}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* Action Button */}
                            {selection.recGender && selection.recAge && (
                                <motion.button
                                    initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                                    onClick={triggerRecommendation}
                                    className="w-full py-4 bg-salon-gold hover:bg-white text-black font-bold rounded-xl shadow-glow transition-all"
                                >
                                    AI 추천받기
                                </motion.button>
                            )}
                        </motion.div>
                    )}

                    {/* COLOR MODE */}
                    {selection.mainCategory === 'color' && (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                            <StepHeader number="1" title="원하는 컬러 선택" />
                            <div className="grid grid-cols-2 gap-2">
                                <TextCard label="내추럴 브라운" onClick={() => handleCategorySelect('natural-brown')} />
                                <TextCard label="쿨톤 (애쉬)" onClick={() => handleCategorySelect('cool-tone')} />
                                <TextCard label="웜톤 (레드/오렌지)" onClick={() => handleCategorySelect('warm-tone')} />
                                <TextCard label="탈색/디자인" onClick={() => handleCategorySelect('bleach-design')} />
                            </div>

                            {selection.category && (
                                <div className="mt-4">
                                    <StepHeader number="2" title="세부 컬러 선택" />
                                    {/* Mock Models for Colors */}
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {(hairstyleModels[`color-${selection.category}`] || hairstyleModels['color-natural-brown']).map(model => (
                                            <div
                                                key={model.id}
                                                onClick={() => handleStyleSelect(model)}
                                                className="cursor-pointer rounded-lg overflow-hidden border border-white/10 hover:border-salon-gold/50 transition-all"
                                            >
                                                <div className="aspect-square relative">
                                                    <Image
                                                        src={model.imageUrl}
                                                        alt={model.name}
                                                        fill
                                                        className="object-cover"
                                                        sizes="(max-width: 768px) 50vw, 33vw"
                                                    />
                                                </div>
                                                <div className="p-2 text-xs text-center bg-white/5">{model.name}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* STYLE TRANSFER MODE (Male/Female) */}
                    {(selection.mainCategory === 'male' || selection.mainCategory === 'female') && (
                        <div className="space-y-4">
                            {/* Reusing existing logic simplified */}
                            {!selection.ageGroup && (
                                <div className="space-y-2">
                                    <StepHeader number="2" title="연령대" />
                                    <div className="grid grid-cols-2 gap-2">
                                        {['20s', '30s', '40s', '50s'].map(age => (
                                            <TextCard key={age} label={age.replace('s', '대')} onClick={() => handleAgeSelect(age as AgeGroup)} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selection.ageGroup && !selection.category && (
                                <div className="space-y-2">
                                    <StepHeader number="3" title="스타일" />
                                    {selection.mainCategory === 'male' ? (
                                        <div className="grid grid-cols-2 gap-2">
                                            <TextCard label="숏/크롭" onClick={() => handleCategorySelect('short-crop')} />
                                            <TextCard label="댄디/내츄럴" onClick={() => handleCategorySelect('dandy-natural')} />
                                            <TextCard label="가르마/포마드" onClick={() => handleCategorySelect('parting-pomade')} />
                                            <TextCard label="트렌드/장발" onClick={() => handleCategorySelect('trend-long')} />
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-2">
                                            <ArrowCard label="기장 (Length)" onClick={() => handleCategorySelect('length')} />
                                            <ArrowCard label="펌/웨이브 (Perm)" onClick={() => handleCategorySelect('perm')} />
                                            <ArrowCard label="앞머리 (Bangs)" onClick={() => handleCategorySelect('bangs')} />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Female Detail */}
                            {selection.mainCategory === 'female' && selection.category && !selection.detail && (
                                <div className="space-y-2">
                                    <StepHeader number="4" title="세부 옵션" />
                                    <div className="grid grid-cols-2 gap-2">
                                        {selection.category === 'bangs' ? (
                                            <>
                                                <TextCard label="풀뱅 (FullBang)" onClick={() => handleDetailSelect('fullbang')} />
                                                <TextCard label="노뱅 (NoBang)" onClick={() => handleDetailSelect('nobang')} />
                                                <TextCard label="시스루뱅 (Seethrough)" onClick={() => handleDetailSelect('seethrough')} />
                                                <TextCard label="사이드뱅 (SideBang)" onClick={() => handleDetailSelect('sidebang')} />
                                            </>
                                        ) : selection.category === 'length' ? (
                                            <>
                                                <TextCard label="롱 (Long)" onClick={() => handleDetailSelect('long')} />
                                                <TextCard label="미디엄 (Medium)" onClick={() => handleDetailSelect('medium')} />
                                                <TextCard label="숏 (Short)" onClick={() => handleDetailSelect('short')} />
                                                <TextCard label="보브 (Bob)" onClick={() => handleDetailSelect('bob')} />
                                            </>
                                        ) : selection.category === 'perm' ? (
                                            <>
                                                <TextCard label="C컬 (C-Curl)" onClick={() => handleDetailSelect('c_curl')} />
                                                <TextCard label="히피펌 (Hippie)" onClick={() => handleDetailSelect('hippie')} />
                                                <TextCard label="스트레이트 (Straight)" onClick={() => handleDetailSelect('straight')} />
                                                <TextCard label="웨이브 (Wavy)" onClick={() => handleDetailSelect('wavy')} />
                                            </>
                                        ) : (
                                            <>
                                                <TextCard label="옵션 A" onClick={() => handleDetailSelect('optionA')} />
                                                <TextCard label="옵션 B" onClick={() => handleDetailSelect('optionB')} />
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Final Model Select - Showing Mock Data */}
                            {((selection.mainCategory === 'male' && selection.category) || (selection.mainCategory === 'female' && selection.detail)) && (
                                <div className="space-y-2">
                                    <StepHeader number="Final" title="모델 선택" />
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pb-10">
                                        {(() => {
                                            // Dynamic key generation
                                            let key = '';
                                            if (selection.mainCategory === 'male' && selection.ageGroup && selection.category) {
                                                key = `${selection.mainCategory}-${selection.ageGroup}-${selection.category}`;
                                            } else if (selection.mainCategory === 'female' && selection.ageGroup && selection.category && selection.detail) {
                                                key = `${selection.mainCategory}-${selection.ageGroup}-${selection.category}-${selection.detail}`;
                                            }

                                            // Fallback to empty if not found, or maybe consistent fallback
                                            const models = hairstyleModels[key] || [];

                                            if (models.length === 0) {
                                                return <div className="col-span-2 text-center text-gray-500 py-4">해당 스타일에 대한 모델 이미지가 준비되지 않았습니다.</div>;
                                            }

                                            return models.map(model => (
                                                <div key={model.id} onClick={() => handleStyleSelect(model)} className="cursor-pointer border border-white/10 rounded-lg overflow-hidden">
                                                    <div className="aspect-[3/4] relative">
                                                        <Image
                                                            src={model.imageUrl}
                                                            alt={model.name}
                                                            fill
                                                            className="object-cover"
                                                            sizes="(max-width: 768px) 50vw, 33vw"
                                                        />
                                                    </div>
                                                </div>
                                            ));
                                        })()}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

// Helpers
function StepHeader({ number, title }: { number: string; title: string }) {
    return (
        <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 rounded-full bg-salon-gold text-black font-bold flex items-center justify-center text-xs">{number}</div>
            <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>
    );
}

function CategoryCard({ icon, label, onClick, highlight }: { icon: React.ReactNode; label: string; onClick: () => void; highlight?: boolean }) {
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center p-6 border rounded-xl transition-all group ${highlight ? 'bg-salon-gold/10 border-salon-gold/50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
            <div className={`mb-3 transition-colors [&>svg]:w-8 [&>svg]:h-8 ${highlight ? 'text-salon-gold' : 'text-gray-400 group-hover:text-white'}`}>{icon}</div>
            <span className={`text-sm font-medium ${highlight ? 'text-salon-gold' : 'text-gray-300 group-hover:text-white'}`}>{label}</span>
        </button>
    );
}

function TextCard({ label, onClick, selected }: { label: string; onClick: () => void; selected?: boolean }) {
    return (
        <button onClick={onClick} className={`p-4 border rounded-xl transition-all text-center ${selected ? 'bg-salon-gold text-black border-salon-gold font-bold' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}>
            {label}
        </button>
    );
}

function ArrowCard({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group">
            <span className="text-gray-200 group-hover:text-white">{label}</span>
            <ChevronRight className="text-gray-500 group-hover:text-salon-gold" />
        </button>
    );
}
