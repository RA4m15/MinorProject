import React from 'react';

interface VaultInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VaultInfoModal: React.FC<VaultInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-xl border border-outline-variant/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-secondary-container/60 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">verified_user</span>
            </div>
            <div>
              <h2
                id="vault-modal-title"
                className="text-base font-semibold text-on-surface tracking-tight"
              >
                Zero-Retention Vault
              </h2>
              <p className="text-xs text-secondary font-medium">
                Local-first session protection
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault information"
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-3 text-sm text-on-surface-variant leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-surface-container-low">
            <p className="text-xs font-semibold text-on-surface mb-1">
              Ephemeral Processing Guarantees
            </p>
            <p className="text-xs leading-relaxed">
              Voice synthesis and personal context memory remain scoped to your active encrypted
              vault session. No prompts or credentials are retained on external training nodes.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-surface-container-low">
            <p className="text-xs font-semibold text-on-surface mb-1">
              30-Day Session Persistence
            </p>
            <p className="text-xs leading-relaxed">
              When “Remember for 30 days” is checked, your vault token persists locally on this
              device; unchecking binds the session strictly to the current browser tab.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
