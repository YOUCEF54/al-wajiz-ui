"use client";

import React, { useState, useEffect } from "react";
import {
    ClipboardDocumentCheckIcon,
    ArrowDownTrayIcon,
    HandThumbUpIcon,
    HandThumbDownIcon,
    SparklesIcon,
    CheckIcon,
    TagIcon,
    DocumentTextIcon,
    DocumentIcon
} from "@heroicons/react/24/outline";

import { HandThumbUpIcon as HandThumbUpSolid, HandThumbDownIcon as HandThumbDownSolid } from "@heroicons/react/24/solid";
import { exportToPDF, exportToWord } from "@/utils/exportUtils";

export default function SummaryCard({ result, loading, error, setSelectedGenre, handleSubmit }) {
    const [copied, setCopied] = useState(false);
    const [feedback, setFeedback] = useState(null); // 'up' | 'down'
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [exporting, setExporting] = useState(false);

    const handleCopy = () => {
        if (!result) return;
        let textToCopy = `${result.final_summary}\n\nKey Points:\n${result.extracted_sentences.map(s => `- ${s}`).join('\n')}`;
        if (result.keywords && result.keywords.length > 0) {
            textToCopy += `\n\nKeywords: ${result.keywords.map(([word]) => word).join(', ')}`;
        }
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleExport = async (format) => {
        if (!result) return;
        setExporting(true);
        setShowExportMenu(false);

        try {
            if (format === 'pdf') {
                await exportToPDF(result);
            } else if (format === 'docx') {
                await exportToWord(result);
            }
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    const handleFeedback = (type) => {
        setFeedback(type);
        console.log(`User feedback: ${type}`);
    };

    // Loading steps configuration
    const loadingSteps = [
        { icon: "🔍", text: "جاري تحليل النص...", subtext: "Analyzing text" },
        { icon: "🏷️", text: "تصنيف نوع المحتوى...", subtext: "Classifying genre" },
        { icon: "📚", text: "اختيار النموذج المناسب...", subtext: "Selecting model" },
        { icon: "✂️", text: "استخراج الجمل المهمة...", subtext: "Extracting key sentences" },
        { icon: "🤖", text: "توليد الملخص...", subtext: "Generating summary" },
    ];

    // Loading Steps Animation with useEffect
    const [loadingStep, setLoadingStep] = useState(0);

    // Use useEffect for step animation
    useEffect(() => {
        if (loading) {
            const timer = setInterval(() => {
                setLoadingStep(prev => {
                    if (prev < loadingSteps.length - 1) {
                        return prev + 1;
                    }
                    return prev;
                });
            }, 800);
            return () => clearInterval(timer);
        } else {
            setLoadingStep(0);
        }
    }, [loading]);

    // Animate through steps when loading
    if (loading) {
        const currentStep = loadingSteps[Math.min(loadingStep, loadingSteps.length - 1)];

        return (
            <div className="bg-card rounded-3xl shadow-sm border border-border p-8 h-full flex flex-col justify-center items-center space-y-6 text-center">
                {/* Animated Icon */}
                <div className="relative w-20 h-20">
                    <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
                    <div className="relative flex items-center justify-center w-full h-full bg-input rounded-full text-4xl">
                        {currentStep.icon}
                    </div>
                </div>

                {/* Current Step */}
                <div className="space-y-2">
                    <p className="text-lg font-bold font-ui text-foreground">
                        {currentStep.text}
                    </p>
                    <p className="text-xs text-secondary font-ui">
                        {currentStep.subtext}
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center gap-2 mt-4">
                    {loadingSteps.map((step, idx) => (
                        <div
                            key={idx}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${idx <= loadingStep
                                ? 'bg-primary scale-110'
                                : 'bg-input'
                                }`}
                        />
                    ))}
                </div>

                {/* Step List */}
                <div className="w-full max-w-xs space-y-2 mt-4">
                    {loadingSteps.map((step, idx) => (
                        <div
                            key={idx}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 ${idx === loadingStep
                                ? 'bg-primary/10 text-primary'
                                : idx < loadingStep
                                    ? 'text-green-600'
                                    : 'text-secondary/50'
                                }`}
                        >
                            <span className="text-lg">{idx < loadingStep ? '✓' : step.icon}</span>
                            <span className="text-sm font-ui">{step.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Initial Empty State
    if (!result && !error) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-secondary space-y-4 rounded-3xl border-2 border-dashed border-border/50 bg-card/50">
                <SparklesIcon className="w-16 h-16 text-border" />
                <h3 className="text-xl font-bold font-ui text-foreground/80">مُلخّصك جاهز للإطلاق</h3>
                <p className="max-w-xs font-ui text-sm">أدخل النص في اللوحة اليمنى واضغط على "تلخيص" لترى النتيجة هنا.</p>
            </div>
        );
    }

    // Error State
    if (error) {
        return (
            <div className="bg-red-50 rounded-3xl border border-red-200 p-8 h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-500 font-bold text-xl">!</div>
                <h3 className="text-lg font-bold font-ui text-red-700">حدث خطأ ما</h3>
                <p className="text-red-600 font-ui text-sm">{error}</p>
            </div>
        );
    }

    // Result State
    return (
        <div className="bg-card rounded-3xl shadow-lg border border-primary/20 p-8 h-full flex flex-col relative overflow-hidden">
            {/* Decorative Glow */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-orange-400"></div>

            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold font-ui text-foreground flex items-center gap-2">
                    <SparklesIcon className="w-6 h-6 text-primary" />
                    الملخص الذكي
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={handleCopy}
                        className="p-2 hover:bg-input rounded-full text-secondary transition-colors relative"
                        title="نسخ النص"
                    >
                        {copied ? <CheckIcon className="w-5 h-5 text-green-500" /> : <ClipboardDocumentCheckIcon className="w-5 h-5" />}
                    </button>
                    {/* Export Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className="p-2 hover:bg-input rounded-full text-secondary transition-colors"
                            title="تصدير"
                            disabled={exporting}
                        >
                            {exporting ? (
                                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary block"></span>
                            ) : (
                                <ArrowDownTrayIcon className="w-5 h-5" />
                            )}
                        </button>
                        {showExportMenu && (
                            <div className="absolute left-0 mt-2 bg-card border border-border rounded-xl shadow-lg z-10 overflow-hidden">
                                <button
                                    onClick={() => handleExport('pdf')}
                                    className="flex items-center gap-2 px-4 py-2 hover:bg-input w-full text-sm font-ui text-foreground"
                                >
                                    <DocumentIcon className="w-4 h-4 text-red-500" />
                                    PDF
                                </button>
                                <button
                                    onClick={() => handleExport('docx')}
                                    className="flex items-center gap-2 px-4 py-2 hover:bg-input w-full text-sm font-ui text-foreground"
                                >
                                    <DocumentTextIcon className="w-4 h-4 text-blue-500" />
                                    Word
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Genre Detection & Model Selector */}
            {result.genre && (
                <div className="flex flex-wrap items-center gap-3 mb-6 p-3 bg-input/50 rounded-xl">
                    {/* Auto-detected genre */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-secondary font-ui">تم اكتشاف:</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-ui ${result.genre === 'educational'
                            ? 'bg-blue-100 text-blue-700'
                            : result.genre === 'news'
                                ? 'bg-green-100 text-green-700'
                                : result.genre === 'technical'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-gray-100 text-gray-700'
                            }`}>
                            {result.genre === 'educational' ? '📚 تعليمي'
                                : result.genre === 'news' ? '📰 أخبار'
                                    : result.genre === 'technical' ? '💻 تقني'
                                        : '📄 عام'}
                            {result.genre_confidence && ` (${(result.genre_confidence * 100).toFixed(0)}%)`}
                        </span>
                    </div>

                    {/* Model selector removed - Auto-detection is final */}
                    {result.model_used && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-secondary font-ui">النموذج المستخدم:</span>
                            <span className="text-xs font-bold text-primary font-ui bg-primary/10 px-2 py-0.5 rounded-md">
                                {result.model_used}
                            </span>
                        </div>
                    )}

                    {/* Redundant display removed */}
                </div>
            )}

            <div className="flex-grow space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                {/* Abstractive Summary (The Gist) */}
                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-primary font-ui uppercase tracking-wider">الخلاصة (The Gist)</h3>
                    <div className="space-y-4">
                        {result.final_summary.split('\n\n').filter(p => p.trim()).map((paragraph, idx) => (
                            <p key={idx} className="text-lg leading-loose font-sans text-foreground/90 font-medium">
                                {paragraph.trim()}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Keywords Section - Sparkle & Color Visualization */}
                {result.keywords && result.keywords.length > 0 && (
                    <>
                        <div className="border-t border-border my-4"></div>
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-primary font-ui uppercase tracking-wider flex items-center gap-2">
                                <TagIcon className="w-4 h-4" />
                                الكلمات المفتاحية (Keywords)
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 py-3 px-2 rounded-xl">
                                {[...result.keywords]
                                    .sort((a, b) => b[1] - a[1])
                                    .map(([word, weight], idx) => {
                                        const maxWeight = result.keywords[0]?.[1] || 100;
                                        const normalizedWeight = weight / maxWeight;

                                        // Visual Thresholds
                                        const isTop = normalizedWeight > 0.8;
                                        const isHigh = normalizedWeight > 0.5;

                                        // Fixed size for consistency
                                        const fontSize = "0.875rem"; // text-sm
                                        const fontWeight = isHigh ? 600 : 400;

                                        // Color logic (Warmer/Darker for importance)
                                        const hue = 25 + (normalizedWeight * 10);
                                        const saturation = 70 + (normalizedWeight * 30);
                                        const lightness = 50 - (normalizedWeight * 10);

                                        return (
                                            <span
                                                key={idx}
                                                className={`
                                                    group relative rounded-full font-ui transition-all duration-300 hover:pr-3 cursor-default border flex items-center gap-1.5 overflow-hidden
                                                    ${isTop ? 'shadow-sm' : ''}
                                                `}
                                                style={{
                                                    fontSize: fontSize,
                                                    padding: "6px 14px",
                                                    backgroundColor: `hsla(${hue}, ${saturation}%, ${lightness}%, ${0.1 + normalizedWeight * 0.15})`,
                                                    color: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
                                                    borderColor: `hsla(${hue}, ${saturation}%, ${lightness}%, ${0.2 + normalizedWeight * 0.3})`,
                                                    fontWeight: fontWeight,
                                                }}
                                            >
                                                {/* Sparkle Icon - Filled for top, Outline for others */}
                                                {(isTop || isHigh) && (
                                                    <SparklesIcon
                                                        className={`w-4 h-4 flex-shrink-0 ${isTop ? 'fill-current animate-pulse' : 'opacity-70'}`}
                                                    />
                                                )}
                                                {!isTop && !isHigh && normalizedWeight > 0.2 && (
                                                    <SparklesIcon className="w-3 h-3 opacity-40 flex-shrink-0" />
                                                )}

                                                <span className="z-10">{word}</span>

                                                {/* Percentage Reveal on Hover */}
                                                <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-out opacity-0 group-hover:opacity-100 whitespace-nowrap text-xs bg-black/5 rounded-full px-1.5 py-0.5 mr-1 font-sans">
                                                    {weight.toFixed(1)}%
                                                </span>
                                            </span>
                                        );
                                    })}
                            </div>
                        </div>
                    </>
                )}

                <div className="border-t border-border my-4"></div>

                {/* Extracted Points */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-secondary font-ui uppercase tracking-wider">أهم النقاط (Key Points)</h3>
                    <ul className="space-y-3">
                        {result.extracted_sentences.map((sent, idx) => (
                            <li key={idx} className="flex gap-3 text-foreground/80 leading-relaxed group">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-colors flex-shrink-0"></span>
                                <span>{sent}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Feedback Footer */}
            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-sm text-secondary font-ui">
                <span>هل كان هذا مفيداً؟</span>
                <div className="flex gap-2">
                    <button
                        onClick={() => handleFeedback('up')}
                        className={`flex items-center gap-1 hover:text-primary transition-colors hover:bg-input px-2 py-1 rounded ${feedback === 'up' ? 'text-primary font-semibold' : ''}`}
                    >
                        {feedback === 'up' ? <HandThumbUpSolid className="w-4 h-4" /> : <HandThumbUpIcon className="w-4 h-4" />}
                        <span>نعم</span>
                    </button>
                    <button
                        onClick={() => handleFeedback('down')}
                        className={`flex items-center gap-1 hover:text-red-500 transition-colors hover:bg-input px-2 py-1 rounded ${feedback === 'down' ? 'text-red-500 font-semibold' : ''}`}
                    >
                        {feedback === 'down' ? <HandThumbDownSolid className="w-4 h-4" /> : <HandThumbDownIcon className="w-4 h-4" />}
                        <span>لا</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
