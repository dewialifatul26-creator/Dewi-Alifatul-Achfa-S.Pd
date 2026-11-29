import React, { useState } from 'react';
import { Check, Copy, Download, Share2, X, FileCode2, ExternalLink } from 'lucide-react';
import { SoundFX } from '../utils/sound';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ open, onClose }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  if (!open) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText =
    'Ayo mainkan Space War - Game Edukasi Tata Surya (IPA SMP) oleh Kapten DewiAsix! Hindari asteroid dan jawab kuis Tata Surya untuk Turbo Boost!';
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;

  const handleCopyLink = async () => {
    SoundFX.click();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const handleCopyHtml = async () => {
    SoundFX.click();
    try {
      const res = await fetch('/space-war.html');
      const htmlText = await res.text();
      await navigator.clipboard.writeText(htmlText);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2400);
    } catch {
      // Fallback ignored if fetch/clipboard fails
    }
  };

  const handleNativeShare = async () => {
    SoundFX.click();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Space War - Game Edukasi Tata Surya | Kapten DewiAsix',
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled native share
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-[380px] rounded-3xl bg-slate-900 border border-cyan-400/45 p-5 shadow-[0_0_40px_rgba(34,211,238,0.22)] animate-pop text-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-orbitron text-sm font-extrabold text-white">BAGIKAN &amp; UNDUH HTML</h3>
              <p className="text-[11px] text-slate-400">Siap dibagikan ke siswa &amp; guru</p>
            </div>
          </div>
          <button
            onClick={() => {
              SoundFX.click();
              onClose();
            }}
            aria-label="Tutup"
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/70 flex items-center justify-center text-slate-300 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Share URL Box */}
        <div className="rounded-2xl bg-slate-950/90 border border-slate-700/80 p-3 mb-3">
          <span className="block text-[10px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
            1. Bagikan Tautan Langsung
          </span>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-[11px] text-slate-200 outline-none truncate"
            />
            <button
              onClick={handleCopyLink}
              className="shrink-0 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2.5">
            {typeof navigator !== 'undefined' && 'share' in navigator ? (
              <button
                onClick={handleNativeShare}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/35 text-[11px] font-bold text-cyan-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Bagikan...
              </button>
            ) : (
              <a
                href="/space-war.html"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => SoundFX.click()}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/35 text-[11px] font-bold text-cyan-200 flex items-center justify-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka HTML
              </a>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => SoundFX.click()}
              className="py-2 px-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 transition"
            >
              <span>💬</span>
              WhatsApp
            </a>
          </div>
        </div>

        {/* Standalone HTML Download */}
        <div className="rounded-2xl bg-slate-950/90 border border-amber-500/35 p-3 space-y-2">
          <span className="block text-[10px] font-bold text-amber-300 uppercase tracking-wider">
            2. File HTML Tunggal (Offline / LMS)
          </span>
          <p className="text-[11px] text-slate-300 leading-snug">
            Unduh file <code className="text-amber-200">.html</code> lengkap dalam satu berkas agar bisa dibuka langsung di HP, laptop, atau Google Classroom.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <a
              href="/space-war.html"
              download="Space-War-Tata-Surya.html"
              onClick={() => SoundFX.click()}
              className="btn-space-primary py-2.5 px-3 rounded-xl text-[11px] font-orbitron font-bold text-white flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              UNDUH .HTML
            </a>
            <button
              onClick={handleCopyHtml}
              className="btn-space-secondary py-2.5 px-3 rounded-xl text-[11px] font-bold text-cyan-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedHtml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <FileCode2 className="w-3.5 h-3.5" />}
              <span>{copiedHtml ? 'Kode Disalin!' : 'Salin Kode'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
