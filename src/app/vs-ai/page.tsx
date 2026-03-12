"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ProviderModel {
  id: string;
  name: string;
}

interface Provider {
  id: string;
  models: ProviderModel[];
}

const CUSTOM_MODEL_ID = "__custom__";

export default function VsAiPage() {
  const router = useRouter();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [customKey, setCustomKey] = useState<string>("");
  const [customModel, setCustomModel] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/ai-move")
      .then((res) => res.json())
      .then((data) => {
        setProviders(data.providers || []);
        if (data.providers?.length > 0) {
          setSelectedProvider(data.providers[0].id);
          if (data.providers[0].models?.length > 0) {
            setSelectedModel(data.providers[0].models[0].id);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentModels =
    providers.find((p) => p.id === selectedProvider)?.models || [];

  const isCustom = selectedModel === CUSTOM_MODEL_ID;
  const showCustomOption = selectedProvider !== "openai";

  const canStart =
    selectedProvider &&
    (isCustom ? customKey.trim() && customModel.trim() : selectedModel);

  const handleStart = () => {
    sessionStorage.setItem("vsAiProvider", selectedProvider);
    if (isCustom) {
      sessionStorage.setItem("vsAiModel", customModel.trim());
      sessionStorage.setItem("vsAiCustomKey", customKey.trim());
    } else {
      sessionStorage.setItem("vsAiModel", selectedModel);
      sessionStorage.removeItem("vsAiCustomKey");
    }
    sessionStorage.setItem("level", "1");
    router.push("/vs-ai/game");
  };

  const providerDisplayName: Record<string, string> = {
    openai: "OpenAI (GPT)",
    zhipu: "智谱 (Zhipu)",
    moonshot: "Moonshot (Kimi)",
  };

  const providerIcon: Record<string, string> = {
    openai: "🟢",
    zhipu: "🔵",
    moonshot: "🌙",
  };

  return (
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{
        background:
          "radial-gradient(ellipse at center, #1a1035 0%, #0a0612 70%)",
      }}
    >
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "url(/images/locations/castle.svg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 p-6 py-8 w-full max-w-4xl mx-auto">
        <button
          onClick={() => router.push("/")}
          className="self-start text-sm opacity-60 hover:opacity-100 transition-opacity"
        >
          ← Back to Menu
        </button>

        {/* Header */}
        <div className="flex flex-col items-center gap-4">
          <h1
            className="text-3xl font-bold tracking-wider text-center"
            style={{
              color: "#c9a84c",
              textShadow: "0 0 20px rgba(201,168,76,0.3)",
            }}
          >
            VS AI Battle
          </h1>
          <div className="flex gap-4 items-center">
            <Image
              src="/images/avatars/player.svg"
              alt="You"
              width={64}
              height={64}
              className="rounded-full border-2 border-amber-600/50"
            />
            <span className="text-xl font-bold" style={{ color: "#c9a84c" }}>
              VS
            </span>
            <div
              className="w-16 h-16 rounded-full border-2 border-purple-500/50 flex items-center justify-center text-2xl"
              style={{ background: "rgba(139,92,246,0.15)" }}
            >
              🤖
            </div>
          </div>
          <p className="text-center text-sm opacity-70 max-w-md">
            Challenge a real AI model. The LLM will analyze the board and pick
            cards strategically.
          </p>
        </div>

        {loading ? (
          <div className="text-center opacity-60">Loading providers...</div>
        ) : (
          <div className="flex flex-col md:flex-row gap-6 w-full">
            {/* Left: Selection */}
            <div className="flex-1 space-y-4">
              {/* Provider Selection */}
              <div>
                <label className="block text-sm mb-2 opacity-70 font-semibold">
                  AI Provider
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {providers.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelectedProvider(p.id);
                        setSelectedModel(p.models[0]?.id || "");
                        setCustomKey("");
                        setCustomModel("");
                      }}
                      className={`py-2.5 px-4 rounded-lg text-sm text-left transition-all flex items-center gap-2 ${
                        selectedProvider === p.id
                          ? "border-2 scale-[1.02]"
                          : "border border-white/10 hover:border-white/30"
                      }`}
                      style={
                        selectedProvider === p.id
                          ? {
                              borderColor: "#c9a84c",
                              background: "rgba(201,168,76,0.15)",
                              color: "#c9a84c",
                            }
                          : { background: "rgba(255,255,255,0.05)" }
                      }
                    >
                      <span>{providerIcon[p.id] || "🤖"}</span>
                      <span>{providerDisplayName[p.id] || p.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Selection */}
              <div>
                <label className="block text-sm mb-2 opacity-70 font-semibold">
                  AI Model
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {currentModels.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`py-2 px-4 rounded-lg text-sm text-left transition-all ${
                        selectedModel === m.id
                          ? "border-2 scale-[1.02]"
                          : "border border-white/10 hover:border-white/30"
                      }`}
                      style={
                        selectedModel === m.id
                          ? {
                              borderColor: "#c9a84c",
                              background: "rgba(201,168,76,0.15)",
                              color: "#c9a84c",
                            }
                          : { background: "rgba(255,255,255,0.05)" }
                      }
                    >
                      {m.name}
                    </button>
                  ))}
                  {/* Custom option for non-OpenAI */}
                  {showCustomOption && (
                    <button
                      onClick={() => setSelectedModel(CUSTOM_MODEL_ID)}
                      className={`py-2 px-4 rounded-lg text-sm text-left transition-all flex items-center gap-2 ${
                        isCustom
                          ? "border-2 scale-[1.02]"
                          : "border border-white/10 hover:border-white/30"
                      }`}
                      style={
                        isCustom
                          ? {
                              borderColor: "#a78bfa",
                              background: "rgba(139,92,246,0.15)",
                              color: "#a78bfa",
                            }
                          : { background: "rgba(255,255,255,0.05)" }
                      }
                    >
                      <span>⚙️</span>
                      <span>Custom (Use your own key)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Custom inputs */}
              {isCustom && (
                <div
                  className="space-y-3 p-4 rounded-lg border"
                  style={{
                    background: "rgba(139,92,246,0.08)",
                    borderColor: "rgba(139,92,246,0.25)",
                  }}
                >
                  <div>
                    <label className="block text-xs mb-1 opacity-70">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={customKey}
                      onChange={(e) => setCustomKey(e.target.value)}
                      placeholder="Enter your API key"
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-400"
                      style={{
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#e8e0d0",
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 opacity-70">
                      Model Name
                    </label>
                    <input
                      type="text"
                      value={customModel}
                      onChange={(e) => setCustomModel(e.target.value)}
                      placeholder={
                        selectedProvider === "zhipu"
                          ? "e.g. GLM-4.7"
                          : selectedProvider === "moonshot"
                            ? "e.g. kimi-k2-turbo-preview"
                            : "Enter model name"
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none focus:ring-2"
                      style={{
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#e8e0d0",
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Start Button */}
              <button
                onClick={handleStart}
                disabled={!canStart}
                className="w-full py-3 px-6 rounded-lg text-lg font-bold transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 mt-2"
                style={{
                  background: "linear-gradient(135deg, #c9a84c, #8b6914)",
                  color: "#1a1035",
                }}
              >
                Start Battle
              </button>
            </div>

            {/* Right: Tips */}
            <div
              className="md:w-72 shrink-0 p-4 rounded-xl space-y-4 self-start"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#c9a84c" }}>
                <span>💡</span>
                <span>Tips</span>
              </div>

              <div className="text-xs space-y-3 opacity-80 leading-relaxed">
                <p>
                  We provide free AI model access for all players, but
                  <span style={{ color: "#fbbf24" }}> quotas are limited</span>.
                </p>
                <p>
                  If you encounter a{" "}
                  <span
                    className="px-1.5 py-0.5 rounded text-xs"
                    style={{
                      background: "rgba(239,68,68,0.15)",
                      color: "#fca5a5",
                    }}
                  >
                    quota exceeded
                  </span>{" "}
                  error during battle, simply select{" "}
                  <span style={{ color: "#a78bfa" }}>Custom</span> under any
                  provider and enter your own API key.
                </p>

                <div
                  className="p-3 rounded-lg"
                  style={{
                    background: "rgba(130,71,229,0.1)",
                    border: "1px solid rgba(130,71,229,0.2)",
                  }}
                >
                  <p className="flex items-center gap-1.5 font-semibold mb-1" style={{ color: "#a78bfa" }}>
                    <span>🔒</span> Privacy First
                  </p>
                  <p>
                    Your API key is <span style={{ color: "#a78bfa" }}>never stored</span> on
                    our servers. It is only used during your active battle
                    session and sent directly to the AI provider. Once you close
                    the page, it&apos;s gone.
                  </p>
                </div>

                <div className="pt-1 space-y-1.5">
                  <p className="font-semibold" style={{ color: "#c9a84c" }}>
                    Get your API keys:
                  </p>
                  <a
                    href="https://open.bigmodel.cn/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:opacity-80 transition-opacity"
                    style={{ color: "#93c5fd" }}
                  >
                    🔵 智谱 → open.bigmodel.cn
                  </a>
                  <a
                    href="https://platform.moonshot.cn/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:opacity-80 transition-opacity"
                    style={{ color: "#93c5fd" }}
                  >
                    🌙 Moonshot → platform.moonshot.cn
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
