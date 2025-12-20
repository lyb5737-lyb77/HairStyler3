"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Users, Palette, ChevronRight, RotateCcw } from "lucide-react";
import Image from "next/image";

// --- Types ---
type MainCategory = 'male' | 'female' | 'color';
type AgeGroup = '20s' | '30s' | '40s' | '50s';
type FemaleCategory = 'length' | 'perm' | 'bangs';
type MaleCategory = 'short-crop' | 'dandy-natural' | 'parting-pomade' | 'trend-long';
type ColorCategory = 'natural-brown' | 'cool-tone' | 'warm-tone' | 'bleach-design';
type LengthOption = 'short' | 'bob' | 'medium' | 'long';
type PermOption = 'straight' | 'c-curl' | 's-wave' | 'hippie' | 'special';
type BangsOption = 'full' | 'see-through' | 'side-bang' | 'no-bang';

export interface HairstyleSelection {
    mainCategory: MainCategory | null;
    ageGroup: AgeGroup | null;
    category: string | null;
    detail: string | null;
    finalStyle: HairstyleModel | null;
}

export interface HairstyleModel {
    id: string;
    name: string;
    imageUrl: string;
    description: string;
}

interface StyleSelectorProps {
    onComplete: (selection: HairstyleSelection, resultMock?: string) => void;
}

// --- Local Data Mapping ---
// Note: In a real app, this would be fetched from an API or generated at build time.
// We are mapping the "Reference Logic" to the "Actual Files" we copied.
const hairstyleModels: Record<string, HairstyleModel[]> = {
    // --- FEMALE Mappings ---

    // 1. Length (folder: /woman/Length/...)
    'female-20s-length-long': Array.from({ length: 15 }, (_, i) => ({
        id: `f-l-l-${i + 1}`,
        name: `Long Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/Length/Long/long_style${String(i + 1).padStart(2, '0')}.png`,
        description: '우아하고 여성스러운 롱 헤어'
    })),
    'female-20s-length-medium': Array.from({ length: 15 }, (_, i) => ({
        id: `f-l-m-${i + 1}`,
        name: `Medium Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/Length/Medium/medium_style${String(i + 1).padStart(2, '0')}.png`,
        description: '세련된 미디엄 기장'
    })),
    'female-20s-length-bob': Array.from({ length: 15 }, (_, i) => ({
        id: `f-l-b-${i + 1}`,
        name: `Bob Cut ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/Length/Bob/bob_style${String(i + 1).padStart(2, '0')}.png`,
        description: '시크한 보브 컷'
    })),
    'female-20s-length-short': Array.from({ length: 15 }, (_, i) => ({
        id: `f-l-s-${i + 1}`,
        name: `Short Cut ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/Length/short/short_style${String(i + 1).padStart(2, '0')}.png`,
        description: '도회적인 숏컷'
    })),

    // 2. Perm (folder: /woman/perm/...)
    'female-20s-perm-straight': Array.from({ length: 15 }, (_, i) => ({
        id: `f-p-s-${i + 1}`,
        name: `Straight Perm ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/perm/straight/straight_style${String(i + 1).padStart(2, '0')}.png`,
        description: '깔끔한 스트레이트 스타일'
    })),
    'female-20s-perm-c-curl': Array.from({ length: 15 }, (_, i) => ({
        id: `f-p-c-${i + 1}`,
        name: `C-Curl Perm ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/perm/c_curl/c_curl_style${String(i + 1).padStart(2, '0')}.png`,
        description: '자연스러운 C컬 펌'
    })),
    'female-20s-perm-hippie': Array.from({ length: 15 }, (_, i) => ({
        id: `f-p-h-${i + 1}`,
        name: `Hippie Perm ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/perm/hippie/hippie_style${String(i + 1).padStart(2, '0')}.png`,
        description: '개성있는 히피 펌'
    })),
    'female-20s-perm-s-wave': Array.from({ length: 15 }, (_, i) => ({
        id: `f-p-w-${i + 1}`,
        name: `Wavy Perm ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/perm/wavy/wavy_style${String(i + 1).padStart(2, '0')}.png`,
        description: '굵고 우아한 S컬 웨이브'
    })), // Note: Mapped 's-wave' to 'wavy' folder based on standard naming or user input implication. User said "wavy" -> S-curl. 

    // 3. Bangs (folder: /woman/bangs/...)
    'female-20s-bangs-full': Array.from({ length: 15 }, (_, i) => ({
        id: `f-b-f-${i + 1}`,
        name: `Full Bang ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/bangs/fullbang/fullbang_style${String(i + 1).padStart(2, '0')}.png`,
        description: '귀여운 풀뱅 스타일'
    })),
    'female-20s-bangs-see-through': Array.from({ length: 15 }, (_, i) => ({
        id: `f-b-st-${i + 1}`,
        name: `See-Through Bang ${i + 1}`,
        imageUrl: `/images/samples/hairSample/woman/bangs/seethrough/seethrough_style${String(i + 1).padStart(2, '0')}.png`,
        description: '여리여리한 시스루뱅'
    })),
    // Additional Bangs specific to folder structure but maybe not in type definition yet? 
    // Types exist: 'full' | 'see-through'. Extending types might be needed if sidebang/nobang are selectable.
    // For now mapping requested paths to existing or extendable logic.


    // --- MALE Mappings ---
    // 1. Short / Crop -> 'shot' folder
    'male-20s-short-crop': Array.from({ length: 15 }, (_, i) => ({
        id: `m-s-c-${i + 1}`,
        name: `Short/Crop Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/man/shot/shot_style${String(i + 1).padStart(2, '0')}.png`,
        description: '깔끔하고 스포티한 숏컷/크롭컷'
    })),

    // 2. Dandy / Natural -> 'dandy' folder
    'male-20s-dandy-natural': Array.from({ length: 15 }, (_, i) => ({
        id: `m-d-n-${i + 1}`,
        name: `Dandy Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/man/dandy/dandy_style${String(i + 1).padStart(2, '0')}.png`,
        description: '깔끔하고 젠틀한 댄디 컷'
    })),

    // 3. Parting / Pomade -> 'parted' folder
    'male-20s-parting-pomade': Array.from({ length: 15 }, (_, i) => ({
        id: `m-p-p-${i + 1}`,
        name: `Parting/Pomade Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/man/parted/parted_style${String(i + 1).padStart(2, '0')}.png`,
        description: '클래식한 가르마/포마드 스타일'
    })),

    // 4. Trend / Long -> 'trend' folder
    'male-20s-trend-long': Array.from({ length: 15 }, (_, i) => ({
        id: `m-t-l-${i + 1}`,
        name: `Trend/Long Style ${i + 1}`,
        imageUrl: `/images/samples/hairSample/man/trend/trend_style${String(i + 1).padStart(2, '0')}.png`,
        description: '트렌디한 장발/리프컷 스타일'
    })),
    // --- COLOR Mappings ---
    'color-natural-brown': Array.from({ length: 15 }, (_, i) => ({
        id: `c-n-b-${i + 1}`,
        name: `Natural Brown ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/natural/natural_style${String(i + 1).padStart(2, '0')}.png`,
        description: '자연스러운 브라운/내추럴 톤'
    })),
    'color-cool-tone': Array.from({ length: 15 }, (_, i) => ({
        id: `c-c-t-${i + 1}`,
        name: `Cool Tone ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/cool/cool_style${String(i + 1).padStart(2, '0')}.png`,
        description: '세련된 쿨톤/애쉬 컬러'
    })),
    'color-warm-tone': Array.from({ length: 15 }, (_, i) => ({
        id: `c-w-t-${i + 1}`,
        name: `Warm Tone ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/warm/warm_style${String(i + 1).padStart(2, '0')}.png`,
        description: '따뜻한 웜톤/오렌지/레드 계열'
    })),
    'color-bleach-design': Array.from({ length: 15 }, (_, i) => ({
        id: `c-b-d-${i + 1}`,
        name: `Bleach Design ${i + 1}`,
        imageUrl: `/images/samples/hairSample/color/bleach/bleach_style${String(i + 1).padStart(2, '0')}.png`,
        description: '개성있는 탈색/디자인 염색'
    })),
};

// Component
export function StyleSelector({ onComplete }: StyleSelectorProps) {
    const [selection, setSelection] = useState<HairstyleSelection>({
        mainCategory: null,
        ageGroup: null,
        category: null,
        detail: null,
        finalStyle: null
    });

    const handleMainCategorySelect = (mainCategory: MainCategory) => {
        setSelection({ mainCategory, ageGroup: null, category: null, detail: null, finalStyle: null });
    };

    const handleAgeSelect = (ageGroup: AgeGroup) => {
        setSelection({ ...selection, ageGroup, category: null, detail: null, finalStyle: null });
    };

    const handleCategorySelect = (category: string) => {
        setSelection({ ...selection, category, detail: null, finalStyle: null });
    };

    const handleDetailSelect = (detail: string) => {
        setSelection({ ...selection, detail, finalStyle: null });
    };

    const handleStyleSelect = (style: HairstyleModel) => {
        const finalSelection = { ...selection, finalStyle: style };
        setSelection(finalSelection);
        // Simulate result generation using the same image (mock)
        onComplete(finalSelection, style.imageUrl);
    };

    const handleReset = () => {
        setSelection({ mainCategory: null, ageGroup: null, category: null, detail: null, finalStyle: null });
    };

    // Logic to determine cache key for model lookup
    const getModelKey = () => {
        if (selection.mainCategory === 'color' && selection.category) return `color-${selection.category}`;
        if (!selection.mainCategory || !selection.ageGroup || !selection.category) return null;

        // Simplification for demo: Map 'male' categories directly
        if (selection.mainCategory === 'male') return `${selection.mainCategory}-${selection.ageGroup}-${selection.category}`;

        // For 'female', we need the detail (length/perm type)
        if (!selection.detail) return null;
        return `${selection.mainCategory}-${selection.ageGroup}-${selection.category}-${selection.detail}`;
    };

    // Fallback to empty array if key doesn't exist
    // We'll also try to 'fuzzy match' or default to 'long' if specific not found for demo purposes to avoid empty screens
    const key = getModelKey();
    let models = key ? hairstyleModels[key] : [];

    // DUMMY FALLBACK for demo (so empty categories still show SOMETHING)
    if ((!models || models.length === 0) && key) {
        if (key.includes('female')) models = hairstyleModels['female-20s-length-long'] || [];
        else if (key.includes('male')) models = hairstyleModels['male-20s-dandy-natural'] || [];
        else if (key.includes('color')) models = hairstyleModels['color-natural-brown'] || [];
    }


    const shouldShowModels = () => {
        if (selection.mainCategory === 'color' && selection.category) return true;
        if (selection.mainCategory === 'male' && selection.category) return true;
        if (selection.mainCategory === 'female' && selection.detail) return true;
        return false;
    };

    // DEBUG LOGGING
    // console.log("Current Selection:", selection);
    // console.log("Model Key:", key);
    // console.log("Models found:", models?.length);

    return (
        <div className="h-full flex flex-col p-4 bg-[#0a0a0c]">
            <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-2">
                <div>
                    <h2 className="text-lg font-display font-bold text-white mb-0.5">스타일 선택</h2>
                    <p className="text-[10px] text-gray-500">원하는 카테고리를 순서대로 선택해주세요.</p>
                </div>
                {selection.mainCategory && (
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 text-[10px] text-gray-400 hover:text-salon-gold transition-colors px-2 py-1 rounded-full border border-white/10 hover:bg-white/5"
                    >
                        <RotateCcw className="w-3 h-3" /> 처음으로
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                <AnimatePresence mode="wait">

                    {/* 1. Main Category */}
                    {!selection.mainCategory && (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="space-y-2">
                            <StepHeader number="1" title="성별을 선택하세요" />
                            <div className="grid grid-cols-1 gap-2">
                                <CategoryCard icon={<User />} label="남성" onClick={() => handleMainCategorySelect('male')} />
                                <CategoryCard icon={<Users />} label="여성" onClick={() => handleMainCategorySelect('female')} />
                                <CategoryCard icon={<Palette />} label="헤어컬러" onClick={() => handleMainCategorySelect('color')} />
                            </div>
                        </motion.div>
                    )}

                    {/* 2. Age Group */}
                    {(selection.mainCategory === 'male' || selection.mainCategory === 'female') && !selection.ageGroup && (
                        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-2">
                            <StepHeader number="2" title="연령대를 선택하세요" />
                            <div className="grid grid-cols-2 gap-2">
                                {['20s', '30s', '40s', '50s'].map(age => (
                                    <TextCard key={age} label={`${age.replace('s', '대')}`} onClick={() => handleAgeSelect(age as AgeGroup)} />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* 3. Male Category */}
                    {selection.mainCategory === 'male' && selection.ageGroup && !selection.category && (
                        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-2">
                            <StepHeader number="3" title="스타일 종류를 선택하세요" />
                            <div className="grid grid-cols-2 gap-2">
                                <TextCard label="숏/크롭" onClick={() => handleCategorySelect('short-crop')} />
                                <TextCard label="댄디/내츄럴" onClick={() => handleCategorySelect('dandy-natural')} />
                                <TextCard label="가르마/포마드" onClick={() => handleCategorySelect('parting-pomade')} />
                                <TextCard label="트렌드/장발" onClick={() => handleCategorySelect('trend-long')} />
                            </div>
                        </motion.div>
                    )}

                    {/* 2? Color Category Selection (Overrides Age Group Step) */}
                    {selection.mainCategory === 'color' && !selection.category && (
                        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-2">
                            <StepHeader number="2" title="헤어 컬러를 선택하세요" />
                            <div className="grid grid-cols-2 gap-2">
                                <TextCard label="내추럴/브라운" onClick={() => handleCategorySelect('natural-brown')} />
                                <TextCard label="쿨톤" onClick={() => handleCategorySelect('cool-tone')} />
                                <TextCard label="웜톤" onClick={() => handleCategorySelect('warm-tone')} />
                                <TextCard label="탈색/디자인" onClick={() => handleCategorySelect('bleach-design')} />
                            </div>
                        </motion.div>
                    )}

                    {/* 3. Female Category */}
                    {selection.mainCategory === 'female' && selection.ageGroup && !selection.category && (
                        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-2">
                            <StepHeader number="3" title="관심 항목을 선택하세요" />
                            <div className="grid grid-cols-1 gap-2">
                                <ArrowCard label="기장 (Length)" onClick={() => handleCategorySelect('length')} />
                                <ArrowCard label="펌/웨이브 (Perm)" onClick={() => handleCategorySelect('perm')} />
                                <ArrowCard label="앞머리 (Bangs)" onClick={() => handleCategorySelect('bangs')} />
                            </div>
                        </motion.div>
                    )}

                    {/* 4. Female Detail */}
                    {selection.mainCategory === 'female' && selection.category && !selection.detail && (
                        <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-2">
                            <StepHeader number="4" title="세부 스타일을 선택하세요" />
                            <div className="grid grid-cols-2 gap-2">
                                {selection.category === 'length' && ['short', 'bob', 'medium', 'long'].map(l => (
                                    <TextCard key={l} label={l.toUpperCase()} onClick={() => handleDetailSelect(l)} />
                                ))}
                                {selection.category === 'perm' && ['straight', 'c-curl', 's-wave', 'hippie', 'special'].map(p => (
                                    <TextCard key={p} label={p.toUpperCase().replace('-', ' ')} onClick={() => handleDetailSelect(p)} />
                                ))}
                                {selection.category === 'bangs' && ['full', 'see-through', 'side-bang', 'no-bang'].map(b => (
                                    <TextCard key={b} label={b.toUpperCase().replace('-', ' ')} onClick={() => handleDetailSelect(b)} />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* 5. Model Selection */}
                    {shouldShowModels() && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                            <StepHeader number="Final" title="모델 스타일 선택" />

                            {models?.length > 0 ? (
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 pb-20">
                                    {models.map((model) => (
                                        <div
                                            key={model.id}
                                            onClick={() => handleStyleSelect(model)}
                                            className={`group cursor-pointer rounded-xl overflow-hidden border transition-all ${selection.finalStyle?.id === model.id
                                                ? 'border-salon-gold shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                                                : 'border-white/10 hover:border-white/30'
                                                }`}
                                        >
                                            <div className="aspect-[3/4] relative overflow-hidden bg-gray-900">
                                                <Image
                                                    src={model.imageUrl}
                                                    alt={model.name}
                                                    fill
                                                    sizes="(max-width: 768px) 50vw, 33vw"
                                                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-20 text-center text-gray-500">
                                    <p>해당 카테고리의 스타일 이미지를 찾을 수 없습니다.</p>
                                    <p className="text-xs mt-2">(Demo: Please check 'Female-Long' or 'Male-Dandy' categories)</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Sub Components ---

function StepHeader({ number, title }: { number: string; title: string }) {
    return (
        <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 rounded-full bg-salon-gold text-black font-bold flex items-center justify-center text-xs">
                {number}
            </div>
            <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>
    );
}

function CategoryCard({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-salon-gold/50 transition-all group"
        >
            <div className="mb-4 text-gray-400 group-hover:text-salon-gold transition-colors [&>svg]:w-10 [&>svg]:h-10">
                {icon}
            </div>
            <span className="text-lg font-medium group-hover:text-white">{label}</span>
        </button>
    );
}

function TextCard({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="p-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-salon-gold/50 transition-all text-center"
        >
            <span className="text-base font-medium text-gray-200 hover:text-white">{label}</span>
        </button>
    );
}

function ArrowCard({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-salon-gold/50 transition-all group"
        >
            <span className="text-lg font-medium text-gray-200 group-hover:text-white">{label}</span>
            <ChevronRight className="text-gray-500 group-hover:text-salon-gold" />
        </button>
    );
}
