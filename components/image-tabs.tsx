"use client";

import { Button } from "./ui/button";
import Image from "next/image";
import { useState } from "react";


export default function ImageTabs() {
  const [activeTab, setActiveTab] = useState("organize"); // organize, hired, boards

  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 py-8">
      {/* Tab Navigation */}
      <div className="flex flex-wrap justify-center gap-4 mb-4">
        <Button
          onClick={() => setActiveTab("organize")}
          className={`h-12 rounded-full px-8 backdrop-blur-md transition-all duration-300 ${activeTab === "organize"
            ? "bg-teal-500/20 text-teal-400 border border-teal-500/50 shadow-[0_0_15px_rgba(20,184,166,0.2)]"
            : "bg-[#1A1D21]/50 text-gray-400 border border-white/5 hover:bg-[#1A1D21] hover:text-white"
            }`}
        >
          Organize Pipeline
        </Button>
        <Button
          onClick={() => setActiveTab("hired")}
          className={`h-12 rounded-full px-8 backdrop-blur-md transition-all duration-300 ${activeTab === "hired"
            ? "bg-purple-500/20 text-purple-400 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
            : "bg-[#1A1D21]/50 text-gray-400 border border-white/5 hover:bg-[#1A1D21] hover:text-white"
            }`}
        >
          Track Success
        </Button>
        <Button
          onClick={() => setActiveTab("boards")}
          className={`h-12 rounded-full px-8 backdrop-blur-md transition-all duration-300 ${activeTab === "boards"
            ? "bg-blue-500/20 text-blue-400 border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
            : "bg-[#1A1D21]/50 text-gray-400 border border-white/5 hover:bg-[#1A1D21] hover:text-white"
            }`}
        >
          Manage Boards
        </Button>
      </div>

      {/* Image Container with Glow Effect */}
      <div className="relative mx-auto mt-8 w-full max-w-5xl">
        {/* Glow Behind Image */}
        <div className={`absolute -inset-1 blur-2xl opacity-30 transition-colors duration-500 rounded-2xl
             ${activeTab === 'organize' ? 'bg-teal-500' :
            activeTab === 'hired' ? 'bg-purple-500' : 'bg-blue-500'}`}
        />

        <div className="relative overflow-hidden rounded-2xl border border-[#2A2F3E] bg-[#0D1117] shadow-2xl transition-all duration-500 hover:scale-[1.01]">
          {/* Window Controls Decoration */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-[#161B22] border-b border-[#2A2F3E] flex items-center px-4 gap-2 z-10">
            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
          </div>

          <div className="pt-10 bg-[#0D1117] min-h-[400px] flex items-center justify-center p-8">
            {/* 
                Ideally we use the actual screenshots. 
                If they are missing or placeholders, we might want to fallback to a text/icon representation 
                so the landing page doesn't look broken.
             */}

            {activeTab === "organize" && (
              <div className="w-full text-center">
                {/* Placeholder if image fails, or try to load image */}
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-white/5">
                  <Image
                    src="/hero-images/hero1.png"
                    alt="Organize Applications Preview"
                    fill
                    className="object-cover object-top"
                    // Fallback in case of error? Next/Image handles loading well.
                    onError={(_e) => {
                      // Basic fallback style could be handled via CSS or state, but hard with just this prop
                    }}
                  />
                  {/* Overlay if image is missing/broken (invisible in code but good practice) */}
                </div>
              </div>
            )}

            {activeTab === "hired" && (
              <div className="w-full text-center">
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-white/5">
                  <Image
                    src="/hero-images/hero2.png"
                    alt="Organize Applications Preview"
                    fill
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}

            {activeTab === "boards" && (
              <div className="w-full text-center">
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-white/5">
                  <Image
                    src="/hero-images/hero3.png"
                    alt="Organize Applications Preview"
                    fill
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
