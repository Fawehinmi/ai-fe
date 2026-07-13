"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

interface PopConfirmProps {
  title: string;
  description?: string;
  onConfirm: () => void;
  children: React.ReactNode;
}

export function PopConfirm({ title, description, onConfirm, children }: PopConfirmProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <div onClick={() => setIsOpen(true)} className="inline-block">
        {children}
      </div>

      {mounted && isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800/60 shadow-2xl rounded-2xl p-6 max-w-sm w-full animate-fade-in">
              <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
              {description && <p className="text-sm text-slate-400 mb-6">{description}</p>}
              <div className="flex items-center gap-3 justify-end mt-6">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onConfirm();
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-500 transition-colors shadow-[0_0_12px_rgba(220,38,38,0.3)]"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
