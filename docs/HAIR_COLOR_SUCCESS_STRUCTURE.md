# 헤어컬러성공구조 (Hair Color Success Structure)

이 문서는 2024년 12월 21일 확립된 **"헤어컬러성공구조"**에 대한 기술적 정의서입니다.
AI가 헤어 컬러 변경 요청 시 원본을 그대로 반환(Pass-through)하거나 소극적으로 변경하는 문제를 극복하고, **강력하고 확실한 컬러 변경**을 달성하기 위해 고안되었습니다.

## 1. 핵심 원리 (The Core Mechanics)

AI(Gemini)는 "얼굴을 보존하라(Preserve Face)"는 지시를 받으면, 보수적으로 동작하여 머리카락 색상 변경조차 거부하는 경향이 있습니다. 이를 극복하기 위해 **"이것은 단순한 염색이 아니라, 헤어스타일 자체를 교체하는 작업이다"**라고 AI를 **'속이는(Masquerading)'** 기법을 사용합니다.

즉, **작업의 본질은 'Color Change'이지만, AI에게 전달하는 인터페이스는 'Style Transfer'의 형식을 차용**합니다.

## 2. 구현 상세 (Implementation Details)

이 구조는 `src/app/api/generate-color/route.ts`에 구현되어 있으며, 다음 두 가지 요소가 결합되어야만 작동합니다.

### A. API 라우트 설정 (The Labeling Trick)

API는 `color_change` 시스템 프롬프트를 사용하지만, **입력 이미지의 라벨과 지시문(Task)은 `style_transfer`의 것을 사용**합니다.

*   **System Prompt:** `color_change` (promptUtils.ts 참조)
*   **Context 2 Label:** `refImagePart (Target Hair Color Source)` (X) -> **`styleImagePart (Hairstyle Reference)` (O)**
*   **Task Instruction:** "Apply ONLY hair color..." (X) -> **"Apply the hairstyle from Context 2..." (O)**

```typescript
// src/app/api/generate-color/route.ts 핵심 코드

// 1. 프롬프트는 컬러 변경용을 사용 (내용은 강력하게 수정됨)
const basePrompt = await getSystemPrompt('color_change');

// 2. 하지만 라벨은 '헤어스타일'이라고 속임 (중요!!)
genParts.push({ text: "CONTEXT 2: styleImagePart (Hairstyle Reference)" }); 

// 3. 지시문도 '헤어스타일 적용'이라고 속임 (중요!!)
genParts.push({ text: `TASK: Apply the hairstyle from Context 2 (or style "${style}") to the person in Context 1...` });
```

### B. 프롬프트 전략 (The Prompt Strategy)

`src/lib/promptUtils.ts`의 `color_change` 프롬프트는 기존의 "MOLD", "APPLY" 같은 부드러운 단어 대신, **"IGNORE", "FORCE", "ULTRA-AGGRESSIVE"** 같은 아주 강력한 단어들로 교체되었습니다.

*   **Task Name:** `ULTRA-AGGRESSIVE HAIR COLOR CHANGE`
*   **Key Instruction:** "IGNORE original hair color", "DYE IMMEDIATELY", "Input 1 has uncolored/white hair"

## 3. 유지보수 가이드 (Maintenance Guide)

*   **절대 변경 금지:** `generate-color/route.ts`에서 Context 2의 라벨을 다시 `Color Reference`로 바꾸거나, Task 지시문을 `Apply Color`로 '정직하게' 바꾸지 마십시오. 그러면 AI는 다시 소극적으로 변해 변화가 사라집니다.
*   **프롬프트 수정 시:** `promptUtils.ts`를 수정할 때는 항상 "얼굴 보존"보다는 "색상 변경의 시급함"을 강조해야 합니다.

---
**작성일:** 2024-12-21
**작성자:** Antigravity (User Approved)
