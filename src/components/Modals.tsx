import { Skull } from 'lucide-react';

interface ResetModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetModal({ open, onClose, onConfirm }: ResetModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
    >
      <div className="souls-panel rounded-xl max-w-sm w-full p-6 text-center space-y-4">
        <Skull className="w-10 h-10 text-red-500 mx-auto" />
        <h2 id="reset-modal-title" className="font-[var(--font-display)] text-lg font-bold text-[#e0d8c8]">
          Mulai Ulang dari Level 1?
        </h2>
        <p className="text-xs sm:text-sm text-[#9a8f7e]">
          Karakter akan kembali ke <strong>Human Level 1 (Tanpa Baju)</strong>, semua stats <strong>5 / 5 / 5 / 5 / 5</strong>, EXP 0, dan tas item kosong.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[40px] rounded-lg bg-[#090807] border border-[#3d3326] text-[#e0d8c8] text-xs font-semibold cursor-pointer"
          >
            Batalkan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 min-h-[40px] rounded-lg bg-[#8c241b] hover:bg-red-700 text-white text-xs font-bold uppercase cursor-pointer"
          >
            Ya, Reset Lv. 1
          </button>
        </div>
      </div>
    </div>
  );
}
