"use client";

import { useState } from "react";
import InputCard from "@/components/InputCard";
import SummaryCard from "@/components/SummaryCard";

export default function AdvancedSummarizer() {
    const [text, setText] = useState("");
    const [method, setMethod] = useState("mmr");
    const [extractTopN, setExtractTopN] = useState(5);
    const [maxLength, setMaxLength] = useState(128);
    // Smart Mode FORCED for Advanced Version
    const smartMode = true;
    const setSmartMode = () => { }; // No-op

    const [selectedGenre, setSelectedGenre] = useState(null);

    const [url, setUrl] = useState("");
    const [activeTab, setActiveTab] = useState("text");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e, formData = null) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            let response;

            if (formData) {
                // File upload
                response = await fetch("http://localhost:8000/summarize-file", {
                    method: "POST",
                    body: formData,
                });
            } else if (activeTab === "url") {
                // URL input
                response = await fetch("http://localhost:8000/summarize-url", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        url,
                        method,
                        extract_top_n: extractTopN,
                        max_length: maxLength
                    }),
                });
            } else {
                // Text input - ALWAYS use SMART endpoint
                response = await fetch("http://localhost:8000/summarize-smart", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        text,
                        method,
                        extract_top_n: extractTopN,
                        max_length: maxLength,
                        genre: selectedGenre,
                    }),
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Failed to summarize text");
            }

            const data = await response.json();
            const keywords_sum = data.keywords?.reduce((acc, keyword) => acc + keyword[1], 0) || 0;
            const keywords_normalized = data.keywords?.map(([word, weight]) => [
                word,
                keywords_sum > 0 ? (weight * 100) / keywords_sum : 0
            ]) || [];

            setResult({ ...data, keywords: keywords_normalized, keywords_sum: keywords_sum });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


    return (
        <main className="min-h-screen bg-background p-4 md:p-8 font-sans">
            <div className="max-w-[1600px] mx-auto h-[calc(100vh-4rem)] flex flex-col gap-6">

                {/* Header */}
                <header className="flex items-center justify-between px-2">
                    <div>
                        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400 font-ui">المُلخّص المتقدم AI (Advanced)</h1>
                        <p className="text-secondary text-sm font-ui">تحليل نوع النص + نماذج مخصصة</p>
                    </div>
                    <a href="/" className="text-primary hover:underline font-ui text-sm">عودة للرئيسية</a>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow ">
                    <div className="h-full">
                        <InputCard
                            text={text}
                            setText={setText}
                            url={url}
                            setUrl={setUrl}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            method={method}
                            setMethod={setMethod}
                            extractTopN={extractTopN}
                            setExtractTopN={setExtractTopN}
                            maxLength={maxLength}
                            setMaxLength={setMaxLength}
                            smartMode={smartMode}
                            setSmartMode={setSmartMode}
                            selectedGenre={selectedGenre}
                            setSelectedGenre={setSelectedGenre}
                            handleSubmit={handleSubmit}
                            loading={loading}
                            hideSmartToggle={true} // HIDE TOGGLE (Always ON)
                        />
                    </div>

                    <div className="h-full">
                        <SummaryCard
                            result={result}
                            loading={loading}
                            error={error}
                            setSelectedGenre={setSelectedGenre}
                            handleSubmit={handleSubmit}
                        />
                    </div>
                </div>
            </div>
        </main>
    );
}
