"use client";

import { useState } from "react";
import {
    DocumentTextIcon,
    LinkIcon,
    PaperClipIcon,
    AdjustmentsHorizontalIcon
} from "@heroicons/react/24/outline";

export default function InputCard({
    text,
    setText,
    url,
    setUrl,
    activeTab,
    setActiveTab,
    method,
    setMethod,
    extractTopN,
    setExtractTopN,
    maxLength,
    setMaxLength,
    smartMode,
    setSmartMode,
    handleSubmit,
    loading,
    hideSmartToggle = false
}) {
    // const [activeTab, setActiveTab] = useState("text"); // Lifted up to parent
    const [fileContent, setFileContent] = useState(""); // Preview content
    const [fileName, setFileName] = useState(""); // Selected file name
    const [selectedFile, setSelectedFile] = useState(null); // The actual file

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileName(file.name);
            setSelectedFile(file);

            // Read file content for preview
            const reader = new FileReader();
            reader.onload = (event) => {
                setFileContent(event.target.result);
            };
            reader.readAsText(file);
        }
    };

    const handleFileSubmit = () => {
        if (selectedFile) {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('method', method);
            formData.append('extract_top_n', extractTopN);
            formData.append('max_length', maxLength);
            handleSubmit(null, formData);
        }
    };

    const clearFile = () => {
        setFileContent("");
        setFileName("");
        setSelectedFile(null);
    };

    return (
        <div className="bg-card rounded-3xl shadow-sm border border-border p-6 h-fit flex flex-col">
            {/* Header / Tabs */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold font-ui text-foreground">المُدخلات (Input)</h2>

                {/* Segmented Control */}
                <div className="flex bg-input rounded-xl p-1 gap-1">
                    <button
                        onClick={() => setActiveTab("text")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-[0.8rem] text-sm font-medium transition-all ${activeTab === "text"
                            ? "bg-white text-primary shadow-sm"
                            : "text-secondary hover:text-foreground"
                            }`}
                    >
                        <DocumentTextIcon className="w-4 h-4" />
                        <span className="font-ui">نص</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("url")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-[0.8rem] text-sm font-medium transition-all ${activeTab === "url"
                            ? "bg-white text-primary shadow-sm"
                            : "text-secondary hover:text-foreground"
                            }`}
                    >
                        <LinkIcon className="w-4 h-4" />
                        <span className="font-ui">رابط</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("pdf")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-[0.8rem] font-medium transition-all ${activeTab === "pdf"
                            ? "bg-white text-primary shadow-sm"
                            : "text-secondary hover:text-foreground"
                            }`}
                    >
                        <PaperClipIcon className="w-4 h-4" />
                        <span className="font-ui">ملف</span>
                    </button>
                </div>
            </div>

            {/* Input Area */}
            <div className="flex-grow mb-6">
                {activeTab === "text" && (
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="لصق النص العربي هنا للتلخيص..."
                        className="w-full h-full min-h-[300px] bg-transparent resize-none outline-none text-foreground placeholder-secondary/50 text-right leading-relaxed text-lg font-sans"
                        dir="rtl"
                    />
                )}
                {activeTab === "pdf" && (
                    <div className="h-full flex flex-col">
                        {!fileContent ? (
                            // File selection view
                            <div className="h-full flex flex-col items-center justify-center text-secondary bg-input/30 rounded-2xl border-2 border-dashed border-border p-8">
                                <PaperClipIcon className="w-12 h-12 mb-4 text-primary/50" />
                                <p className="font-ui text-foreground mb-4">اختر ملف (.txt, .pdf, .docx)</p>
                                <input
                                    type="file"
                                    accept=".txt,.pdf,.docx"
                                    onChange={handleFileSelect}
                                    className="w-full max-w-xs bg-card text-foreground rounded-xl p-3 border border-border file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary-hover file:cursor-pointer cursor-pointer"
                                />
                                <p className="text-xs text-secondary mt-2 font-ui">يدعم: TXT, PDF, Word</p>
                            </div>
                        ) : (
                            // File preview view
                            <div className="h-full flex flex-col rounded-2xl border border-border overflow-hidden">
                                {/* File header */}
                                <div className="flex items-center justify-between bg-input/50 px-4 py-2 border-b border-border">
                                    <div className="flex items-center gap-2">
                                        <DocumentTextIcon className="w-4 h-4 text-primary" />
                                        <span className="text-sm font-ui text-foreground">{fileName}</span>
                                        <span className="text-xs text-secondary">({fileContent.length} حرف)</span>
                                    </div>
                                    <button
                                        onClick={clearFile}
                                        className="text-xs text-secondary hover:text-red-500 font-ui transition-colors"
                                    >
                                        إزالة ✕
                                    </button>
                                </div>
                                {/* File content preview */}
                                <div className="flex-grow overflow-y-auto p-4 bg-input/20">
                                    <pre className="text-foreground/80 text-sm leading-relaxed whitespace-pre-wrap text-right font-sans" dir="rtl">
                                        {fileContent.length > 2000
                                            ? fileContent.substring(0, 2000) + "\n\n... (معاينة أول 2000 حرف)"
                                            : fileContent}
                                    </pre>
                                </div>
                                {/* Submit button for file */}
                                <div className="p-4 border-t border-border bg-card">
                                    <button
                                        onClick={handleFileSubmit}
                                        disabled={loading}
                                        className="w-full py-3 bg-primary text-primary-foreground font-bold font-ui rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                                                <span>جاري التلخيص...</span>
                                            </>
                                        ) : (
                                            <>
                                                <AdjustmentsHorizontalIcon className="w-5 h-5" />
                                                <span>تلخيص الملف</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === "url" && (
                    <div className="h-full flex flex-col items-center justify-center p-6">
                        <div className="w-full max-w-md space-y-4">
                            <div className="text-center space-y-2">
                                <LinkIcon className="w-12 h-12 text-primary mx-auto" />
                                <h3 className="font-bold text-lg text-foreground font-ui">رابط مقالة ويكيبيديا</h3>
                                <p className="text-sm text-secondary font-ui">الصق رابط المقالة العربية هنا</p>
                            </div>
                            <input
                                type="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://ar.wikipedia.org/wiki/..."
                                className="w-full p-4 bg-input rounded-xl border border-transparent focus:border-primary focus:bg-white transition-all text-right text-foreground font-sans outline-none"
                                dir="ltr"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Controls & Actions */}
            <div className="space-y-6 pt-6 border-t border-border">
                {/* Configuration Tags */}
                <div className="flex flex-wrap gap-4 items-center justify-end">

                    {/* Smart Mode Toggle - NEW */}
                    {!hideSmartToggle && (
                        <div className="flex items-center gap-2">
                            <span className="text-secondary text-sm font-ui">وضع ذكي:</span>
                            <button
                                onClick={() => setSmartMode(!smartMode)}
                                className={`relative w-14 h-7 rounded-full transition-all duration-300 ${smartMode
                                    ? 'bg-gradient-to-r from-primary to-orange-400'
                                    : 'bg-input'
                                    }`}
                            >
                                <span
                                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 flex items-center justify-center ${smartMode ? 'right-1' : 'left-1'
                                        }`}
                                >
                                    {smartMode && (
                                        <span className="text-[10px]">✨</span>
                                    )}
                                </span>
                            </button>
                            {smartMode && (
                                <span className="text-xs text-primary font-ui">تحليل تلقائي للنوع</span>
                            )}
                        </div>
                    )}

                    {/* Method Selection */}
                    <div className="flex items-center gap-2">
                        <span className="text-secondary text-sm font-ui">الخوارزمية:</span>
                        <div className="flex bg-input rounded-lg p-1">
                            <button
                                onClick={() => setMethod('mmr')}
                                className={`px-3 py-1 rounded-md text-xs font-ui transition-colors ${method === 'mmr' ? 'bg-white text-primary shadow-sm' : 'text-secondary'}`}
                            >
                                شامل (MMR)
                            </button>
                            <button
                                onClick={() => setMethod('textrank')}
                                className={`px-3 py-1 rounded-md text-xs font-ui transition-colors ${method === 'textrank' ? 'bg-white text-primary shadow-sm' : 'text-secondary'}`}
                            >
                                مركزي (TextRank)
                            </button>
                        </div>
                    </div>

                    {/* Length Control (Simplified) */}
                    <div className="flex items-center gap-2">
                        <span className="text-secondary text-sm font-ui">الطول:</span>
                        <div className="flex bg-input rounded-lg p-1">
                            {[64, 128, 256].map((len) => (
                                <button
                                    key={len}
                                    onClick={() => setMaxLength(len)}
                                    className={`px-3 py-1 rounded-md text-xs font-sans transition-colors ${maxLength === len ? 'bg-white text-primary shadow-sm' : 'text-secondary'}`}
                                >
                                    {len === 64 ? 'قصير' : len === 128 ? 'متوسط' : 'طويل'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    onClick={handleSubmit}
                    disabled={
                        loading ||
                        (activeTab === "text" && text.length < 50) ||
                        (activeTab === "url" && (!url || !url.includes("wikipedia.org")))
                    }
                    className="w-full py-4 bg-primary text-primary-foreground font-bold font-ui rounded-xl hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                            <span>جاري التلخيص... (Processing)</span>
                        </>
                    ) : (
                        <>
                            <AdjustmentsHorizontalIcon className="w-5 h-5" />
                            <span>تلخيص النص (Summarize)</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
