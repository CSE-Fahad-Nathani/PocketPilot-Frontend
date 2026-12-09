import { FiSettings } from "react-icons/fi";

import { formatAmount } from "./bucketMeta";

const WatchlistSettingsModal = ({
  open,
  buckets,
  selectedBucketIds,
  saving,
  onClose,
  onToggleBucket,
  onSelectAll,
  onClearAll,
  onSave,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={saving ? undefined : onClose}
        disabled={saving}
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 max-h-[85vh] w-full max-w-sm overflow-hidden rounded-t-2xl border border-[#7b2cbf]/40 bg-[#240046] shadow-2xl shadow-black/50 sm:rounded-2xl"
      >
        <div className="border-b border-[#3c096c] px-4 py-3">
          <div className="flex items-center gap-2">
            <FiSettings size={14} className="text-[#c4b5fd]" />
            <h2 className="text-base font-semibold text-white">Watchlist</h2>
          </div>
          <p className="mt-0.5 text-[11px] text-[#9d4edd]">
            Choose buckets to include in Watch Total
          </p>
        </div>

        <div className="max-h-[58vh] overflow-y-auto px-4 py-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-[#e0aaff]">
              {selectedBucketIds.length}/{buckets.length} selected
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSelectAll}
                className="text-[10px] text-[#c4b5fd] transition hover:text-[#ddd6fe]"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="text-[10px] text-[#9d4edd] transition hover:text-[#c77dff]"
              >
                Clear
              </button>
            </div>
          </div>

          {buckets.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#7b2cbf]/40 px-3 py-5 text-center text-sm text-[#c77dff]">
              No buckets to watch yet.
            </p>
          ) : (
            <div className="space-y-1.5">
              {buckets.map((bucket) => {
                const checked = selectedBucketIds.includes(Number(bucket.id));

                return (
                  <label
                    key={bucket.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${
                      checked
                        ? "border-[#a78bfa]/35 bg-[#2e1065]/55"
                        : "border-[#3c096c] bg-[#3c096c]/20 hover:bg-[#3c096c]/35"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleBucket(bucket.id)}
                      className="h-4 w-4 rounded border-[#3c096c] bg-[#240046] accent-[#a78bfa]"
                    />
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: bucket.color || "#7b2cbf" }}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-white">
                      {bucket.name}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#c4b5fd]">
                      {formatAmount(bucket.balance)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-[#3c096c] px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-xl border border-[#7b2cbf] px-3 py-2.5 text-sm font-medium text-[#e0aaff] transition hover:bg-[#3c096c] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="flex-1 rounded-xl bg-[#5a189a] px-3 py-2.5 text-sm font-medium text-white transition hover:bg-[#7b2cbf] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WatchlistSettingsModal;
