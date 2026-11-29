import React from 'react';

interface StoryboardModalProps {
  open: boolean;
  onClose: () => void;
}

export const StoryboardModal: React.FC<StoryboardModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      id="storyboardModal"
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
    >
      <div className="storyboard-sheet w-full max-w-5xl max-h-[94dvh] overflow-y-auto thin-scroll rounded-3xl bg-slate-900 border border-cyan-400/40 shadow-2xl p-4 sm:p-6 text-slate-100">
        {/* Header Storyboard */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-5">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-[11px] font-bold uppercase tracking-wider mb-1">
              Storyboard 1 Halaman • Orientasi Potrait (9:16)
            </span>
            <h2 className="font-orbitron text-xl sm:text-2xl font-black text-white">
              GAME EDUKASI &quot;SPACE WAR&quot; — MATERI TATA SURYA (IPA SMP)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Pengembang: <strong className="text-cyan-300">Kapten DewiAsix</strong> (ditampilkan permanen di pojok kanan atas setiap layar)
            </p>
          </div>
          <div className="no-print flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition cursor-pointer"
            >
              🖨️ Cetak / PDF
            </button>
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              ✕ Tutup
            </button>
          </div>
        </div>

        {/* Grid 4 Layar Storyboard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {/* PANEL 1: HALAMAN JUDUL */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 p-3 flex flex-col">
            <div className="text-xs font-orbitron font-bold text-cyan-300 mb-2">1. HALAMAN JUDUL</div>
            <div className="relative aspect-[9/14] rounded-xl bg-gradient-to-b from-slate-900 to-indigo-950 border border-cyan-500/40 p-2.5 flex flex-col justify-between mb-2.5 text-[10px]">
              <div className="flex justify-between items-center">
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[8px]">🔊 ON</span>
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/60 text-cyan-200 font-bold text-[7px]">
                  Kapten DewiAsix
                </span>
              </div>
              <div className="text-center">
                <div className="font-orbitron font-black text-sm text-cyan-300">SPACE WAR</div>
                <div className="text-[8px] text-slate-300">Misi Tata Surya SMP</div>
              </div>
              <div className="flex flex-col items-center gap-1 my-1">
                <span className="text-lg">🚀 ⭐?</span>
                <span className="text-base opacity-80">🛸</span>
              </div>
              <div className="space-y-1">
                <div className="py-1 rounded-lg bg-cyan-600 text-center font-bold text-white text-[9px]">MULAI MISI</div>
                <div className="py-1 rounded-lg border border-cyan-400/50 text-center text-cyan-200 text-[8px]">LIHAT STORYBOARD</div>
              </div>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1 leading-snug">
              <li>• Latar galaksi animasi, ilustrasi pesawat, bintang <strong>?</strong> &amp; UFO alien.</li>
              <li>• Label <strong>Kapten DewiAsix</strong> di pojok kanan atas.</li>
              <li>• Tombol <strong>Mulai Misi</strong> ke Dashboard &amp; tombol audio.</li>
            </ul>
          </div>

          {/* PANEL 2: HALAMAN DASHBOARD */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 p-3 flex flex-col">
            <div className="text-xs font-orbitron font-bold text-emerald-300 mb-2">2. HALAMAN DASHBOARD</div>
            <div className="relative aspect-[9/14] rounded-xl bg-gradient-to-b from-slate-900 to-indigo-950 border border-emerald-500/40 p-2.5 flex flex-col justify-between mb-2.5 text-[10px]">
              <div className="flex justify-between items-center">
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[8px]">←</span>
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/60 text-cyan-200 font-bold text-[7px]">
                  Kapten DewiAsix
                </span>
              </div>
              <div className="font-orbitron font-bold text-[10px] text-white">PILIH LEVEL</div>
              <div className="space-y-1">
                <div className="p-1.5 rounded-lg border border-emerald-400 bg-emerald-950/50 text-[8px]">
                  <strong>EASY</strong> — Alien Pelan (45%)
                </div>
                <div className="p-1.5 rounded-lg border border-amber-400/60 bg-slate-900 text-[8px]">
                  <strong>MEDIUM</strong> — Moderat (65%)
                </div>
                <div className="p-1.5 rounded-lg border border-rose-400/60 bg-slate-900 text-[8px]">
                  <strong>HARD</strong> — Cepat (80%)
                </div>
              </div>
              <div className="p-1 rounded bg-slate-800/80 text-[7px] text-slate-300">
                Aturan: Hindari asteroid, ambil ? untuk boost!
              </div>
              <div className="py-1 rounded-lg bg-blue-600 text-center font-bold text-white text-[9px]">
                TERBANG SEKARANG!
              </div>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1 leading-snug">
              <li>• Memilih level <strong>Easy, Medium, Hard</strong> beserta rekor tertinggi.</li>
              <li>• Menampilkan aturan main &amp; peluang kecerdasan alien.</li>
              <li>• Navigasi masuk ke arena permainan potrait.</li>
            </ul>
          </div>

          {/* PANEL 3: HALAMAN PERMAINAN */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 p-3 flex flex-col">
            <div className="text-xs font-orbitron font-bold text-amber-300 mb-2">3. HALAMAN PERMAINAN</div>
            <div className="relative aspect-[9/14] rounded-xl bg-gradient-to-b from-slate-950 to-slate-900 border border-amber-500/40 p-2 flex flex-col justify-between mb-2.5 text-[10px]">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="px-1 py-0.5 rounded bg-slate-800 text-[7px]">⏸ Skor: 450</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/60 text-cyan-200 font-bold text-[7px]">
                    Kapten DewiAsix
                  </span>
                </div>
                <div className="w-full h-1.5 rounded bg-slate-800 overflow-hidden">
                  <div className="w-2/3 h-full bg-emerald-400" />
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center justify-around py-1 text-center">
                <div className="text-[11px]">
                  ☄️ &nbsp;&nbsp;&nbsp; ⭐<strong className="text-amber-300">?</strong> &nbsp;&nbsp;&nbsp; ☄️
                </div>
                <div className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400 text-[7px] text-amber-200">
                  Kuis Tata Surya -&gt; Turbo!
                </div>
                <div className="text-base">🚀</div>
                <div className="text-sm">
                  🛸 <span className="text-[7px] text-rose-300">(Kejar / Ambil ?)</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1">
                <div className="py-1 rounded bg-slate-800 border border-cyan-500/40 text-center text-[8px]">◀ KIRI</div>
                <div className="py-1 rounded bg-slate-800 border border-cyan-500/40 text-center text-[8px]">KANAN ▶</div>
              </div>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1 leading-snug">
              <li>• Pesawat menghindari asteroid &amp; mengejar <strong>Bintang ?</strong>.</li>
              <li>• Benar jawab soal IPA -&gt; <strong>Turbo Boost</strong> menjauh dari Alien.</li>
              <li>• Alien juga bisa menabrak <strong>?</strong> &amp; melesat bila benar!</li>
            </ul>
          </div>

          {/* PANEL 4: HALAMAN HASIL */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-700 p-3 flex flex-col">
            <div className="text-xs font-orbitron font-bold text-rose-300 mb-2">4. HALAMAN HASIL</div>
            <div className="relative aspect-[9/14] rounded-xl bg-gradient-to-b from-slate-900 to-rose-950/40 border border-rose-500/40 p-2.5 flex flex-col justify-between mb-2.5 text-[10px]">
              <div className="flex justify-end">
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-400/60 text-cyan-200 font-bold text-[7px]">
                  Kapten DewiAsix
                </span>
              </div>
              <div className="text-center">
                <div className="text-[8px] text-rose-300 font-bold">TERTANGKAP ALIEN!</div>
                <div className="text-lg">🏆</div>
                <div className="font-orbitron font-bold text-[9px] text-amber-300">KOMANDAN GALAKSI</div>
              </div>
              <div className="grid grid-cols-2 gap-1 text-center text-[7px]">
                <div className="p-1 rounded bg-slate-800">Skor: 1850</div>
                <div className="p-1 rounded bg-slate-800">Rekor: 2100</div>
                <div className="p-1 rounded bg-slate-800">Jarak: 42 km</div>
                <div className="p-1 rounded bg-slate-800">Akurasi: 83%</div>
              </div>
              <div className="p-1 rounded bg-slate-900 border border-cyan-500/30 text-[7px] text-cyan-200">
                Ringkasan Evaluasi Soal Tata Surya
              </div>
              <div className="grid grid-cols-2 gap-1">
                <div className="py-1 rounded bg-cyan-600 text-center font-bold text-white text-[8px]">MAIN LAGI</div>
                <div className="py-1 rounded border border-cyan-400 text-center text-cyan-200 text-[8px]">DASHBOARD</div>
              </div>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1 leading-snug">
              <li>• Muncul saat Alien berhasil menangkap pesawat pemain.</li>
              <li>• Menampilkan peringkat, skor, jarak, kecepatan maks &amp; akurasi kuis.</li>
              <li>• Evaluasi materi soal salah/fakta Tata Surya untuk refleksi belajar.</li>
            </ul>
          </div>
        </div>

        {/* Tabel Spesifikasi Mekanik & Materi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl bg-slate-950/75 border border-slate-700 p-3.5">
            <h3 className="font-orbitron font-bold text-cyan-300 text-xs mb-2">⚙️ ALUR MEKANIK &amp; LEVEL KESULITAN</h3>
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="py-1">Level</th>
                  <th className="py-1">Laju Alien</th>
                  <th className="py-1">Asteroid</th>
                  <th className="py-1">Alien Benar (?)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                <tr>
                  <td className="py-1 font-bold text-emerald-300">Easy</td>
                  <td>Pelan</td>
                  <td>Jarang</td>
                  <td>45%</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold text-amber-300">Medium</td>
                  <td>Sedang</td>
                  <td>Moderat</td>
                  <td>65%</td>
                </tr>
                <tr>
                  <td className="py-1 font-bold text-rose-300">Hard</td>
                  <td>Cepat</td>
                  <td>Padat</td>
                  <td>80%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rounded-2xl bg-slate-950/75 border border-slate-700 p-3.5">
            <h3 className="font-orbitron font-bold text-amber-300 text-xs mb-2">🪐 CAKUPAN MATERI IPA SMP (36 SOAL)</h3>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Susunan &amp; karakteristik planet (Merkurius–Neptunus), planet dalam &amp; luar, sabuk asteroid, rotasi &amp; revolusi Bumi, pergantian musim, gerhana Matahari &amp; Bulan, fase Bulan, pasang surut, lapisan Matahari, komet–meteoroid–meteor–meteorit, serta satelit alami utama (Bulan, Phobos-Deimos, Ganymede, Titan).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
