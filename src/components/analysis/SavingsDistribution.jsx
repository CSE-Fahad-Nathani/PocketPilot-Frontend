import { useEffect, useMemo, useState } from "react";
import { FiSettings } from "react-icons/fi";

import useSavingBucketStore from "../../store/savingBucketStore";
import useSavingAllocationStore from "../../store/savingAllocationStore";
import useSavingStore from "../../store/savingStore";
import useTransactionStore from "../../store/transactionStore";
import BucketCard, { BucketActionLegend } from "./BucketCard";
import PendingSavingCard from "./PendingSavingCard";
import CreateBucketModal from "./CreateBucketModal";
import AddFundsModal from "./AddFundsModal";
import DistributionModal from "./DistributionModal";
import WithdrawModal from "./WithdrawModal";
import TransferModal from "./TransferModal";
import ArchiveBucketDialog from "./ArchiveBucketDialog";
import WatchlistSettingsModal from "./WatchlistSettingsModal";
import { formatAmount } from "./bucketMeta";
import {
  getBucketWatchlist,
  saveBucketWatchlist,
} from "../../services/bucketWatchlistService";
import { showToast } from "../../store/toastStore";

const SavingsDistribution = () => {
  const { buckets, loading: loadingBuckets, getBuckets } = useSavingBucketStore();
  const { pending, loading: loadingPending, getPending } = useSavingAllocationStore();
  const { getSavings } = useSavingStore();
  const { fetchTransactions } = useTransactionStore();

  const [createOpen, setCreateOpen] = useState(false);
  const [addFundsOpen, setAddFundsOpen] = useState(false);
  const [distributeSaving, setDistributeSaving] = useState(null);
  const [withdrawBucket, setWithdrawBucket] = useState(null);
  const [transferBucket, setTransferBucket] = useState(null);
  const [archiveBucket, setArchiveBucket] = useState(null);

  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const [watchlistSaving, setWatchlistSaving] = useState(false);
  const [selectedBucketIds, setSelectedBucketIds] = useState([]);
  const [draftBucketIds, setDraftBucketIds] = useState([]);

  const loadWatchlist = async (bucketList) => {
    setWatchlistLoading(true);
    try {
      const response = await getBucketWatchlist();
      const activeIds = bucketList.map((bucket) => Number(bucket.id));

      if (response.success && response.data) {
        const validIds = (response.data.bucketIds || [])
          .map((id) => Number(id))
          .filter((id) => activeIds.includes(id));

        // Default = all; otherwise keep remaining valid picks (even if empty).
        if (response.data.isDefault) {
          setSelectedBucketIds(activeIds);
        } else {
          setSelectedBucketIds(validIds);
        }
        return;
      }

      setSelectedBucketIds(activeIds);
    } catch {
      setSelectedBucketIds(bucketList.map((bucket) => Number(bucket.id)));
    } finally {
      setWatchlistLoading(false);
    }
  };

  useEffect(() => {
    getBuckets();
    getPending();
  }, []);

  useEffect(() => {
    if (loadingBuckets) return;
    loadWatchlist(buckets);
  }, [loadingBuckets, buckets.length]);

  const refreshAll = async () => {
    await Promise.all([
      getBuckets(),
      getPending(),
      getSavings(),
      fetchTransactions(),
    ]);
  };

  const totalBucketBalance = useMemo(
    () => buckets.reduce((sum, bucket) => sum + Number(bucket.balance || 0), 0),
    [buckets]
  );

  // Always intersect with live buckets so deleted/archived ids never break UI.
  const activeSelectedIds = useMemo(() => {
    const activeSet = new Set(buckets.map((bucket) => Number(bucket.id)));
    return selectedBucketIds.filter((id) => activeSet.has(Number(id)));
  }, [buckets, selectedBucketIds]);

  const watchTotal = useMemo(() => {
    const selectedSet = new Set(activeSelectedIds.map((id) => Number(id)));
    return buckets.reduce((sum, bucket) => {
      if (!selectedSet.has(Number(bucket.id))) return sum;
      return sum + Number(bucket.balance || 0);
    }, 0);
  }, [buckets, activeSelectedIds]);

  const openWatchlist = () => {
    setDraftBucketIds([...activeSelectedIds]);
    setWatchlistOpen(true);
  };

  const toggleDraftBucket = (bucketId) => {
    setDraftBucketIds((prev) => {
      const id = Number(bucketId);
      return prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
    });
  };

  const handleSaveWatchlist = async () => {
    try {
      setWatchlistSaving(true);
      const response = await saveBucketWatchlist(draftBucketIds);

      if (!response.success) {
        showToast("error", response.message || "Failed to save watchlist.");
        return;
      }

      const activeSet = new Set(buckets.map((bucket) => Number(bucket.id)));
      const validIds = (response.data?.bucketIds || [])
        .map((id) => Number(id))
        .filter((id) => activeSet.has(id));

      setSelectedBucketIds(validIds);
      setWatchlistOpen(false);
      showToast("success", "Watchlist updated.");
    } catch (error) {
      showToast(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Failed to save watchlist."
      );
    } finally {
      setWatchlistSaving(false);
    }
  };

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#e0aaff]">Savings Distribution</h3>
      </div>

      <div className="mb-3 overflow-hidden rounded-3xl border border-[#e0aaff1f] bg-[#240046] p-3">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9d4edd]">Saving Buckets</p>
            <p className="mt-1 text-sm text-[#c77dff]">Clean bucket list with quick actions.</p>
          </div>
          <button type="button" onClick={() => setCreateOpen(true)} className="shrink-0 rounded-full bg-[#5a189a] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#7b2cbf]">+ Create Bucket</button>
        </div>

        <div className="mb-2 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-[#3c096c] bg-[#3c096c]/30 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#9d4edd]">Buckets</p>
            <p className="mt-1 text-lg font-semibold text-white">{buckets.length}</p>
          </div>
          <div className="rounded-2xl border border-[#3c096c] bg-[#3c096c]/30 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#9d4edd]">Total Balance</p>
            <p className="mt-1 text-lg font-semibold text-white">{formatAmount(totalBucketBalance)}</p>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-[#a78bfa]/25 bg-[#2e1065]/40 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#c4b5fd]">Watchlist</p>
            <p className="mt-1 text-lg font-semibold text-white">
              {activeSelectedIds.length}
              <span className="text-sm font-normal text-[#9d4edd]">
                /{buckets.length}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={openWatchlist}
            disabled={watchlistLoading || buckets.length === 0}
            className="rounded-2xl border border-[#a78bfa]/25 bg-[#2e1065]/40 px-3 py-2.5 text-left transition active:scale-[0.99] disabled:opacity-50"
          >
            <div className="flex items-center justify-between gap-1">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#c4b5fd]">
                Watch Total
              </p>
              <FiSettings size={12} className="text-[#c4b5fd]" />
            </div>
            <p className="mt-1 text-lg font-semibold text-[#ddd6fe]">
              {formatAmount(watchTotal)}
            </p>
          </button>
        </div>

        <div className="mb-3">
          <BucketActionLegend />
        </div>

        {loadingBuckets ? (
          <div className="space-y-2">
            <div className="h-14 animate-pulse rounded-xl bg-[#3c096c]/60" />
            <div className="h-14 animate-pulse rounded-xl bg-[#3c096c]/40" />
          </div>
        ) : buckets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#7b2cbf]/40 bg-[#3c096c]/20 px-3 py-5 text-center">
            <p className="text-sm text-[#c77dff]">No Saving Buckets yet.</p>
            <p className="mt-1 text-[10px] text-[#9d4edd]">Create your first bucket to start organizing your savings.</p>
            <button type="button" onClick={() => setCreateOpen(true)} className="mt-3 rounded-full bg-[#5a189a] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#7b2cbf]">Create Bucket</button>
          </div>
        ) : (
          <div className="space-y-2">
            {buckets.map((bucket) => (
              <BucketCard
                key={bucket.id}
                bucket={bucket}
                onWithdraw={setWithdrawBucket}
                onTransfer={setTransferBucket}
                onArchive={setArchiveBucket}
              />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#e0aaff1f] bg-[#240046] p-3">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#c77dff]">Pending Savings</p>
            <p className="mt-0.5 text-[10px] text-[#9d4edd]">
              {pending.length} pending · distribute to buckets
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddFundsOpen(true)}
            className="shrink-0 rounded-full bg-[#5a189a] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#7b2cbf]"
          >
            + Add funds
          </button>
        </div>

        {loadingPending ? (
          <div className="space-y-2">
            <div className="h-16 animate-pulse rounded-xl bg-[#3c096c]/60" />
            <div className="h-16 animate-pulse rounded-xl bg-[#3c096c]/40" />
          </div>
        ) : pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#4ade80]/30 px-3 py-4 text-center">
            <p className="text-sm text-[#4ade80]">All savings distributed</p>
            <p className="mt-1 text-[10px] text-[#9d4edd]">
              Got extra cash? Add funds to Pending anytime.
            </p>
            <button
              type="button"
              onClick={() => setAddFundsOpen(true)}
              className="mt-3 rounded-full bg-[#5a189a] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#7b2cbf]"
            >
              + Add funds
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {pending.map((saving) => (
              <PendingSavingCard key={saving.id} saving={saving} onDistribute={setDistributeSaving} />
            ))}
          </div>
        )}
      </div>

      <CreateBucketModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={refreshAll} />
      <AddFundsModal open={addFundsOpen} onClose={() => setAddFundsOpen(false)} onCreated={refreshAll} />
      <DistributionModal open={Boolean(distributeSaving)} saving={distributeSaving} onClose={() => setDistributeSaving(null)} onDistributed={refreshAll} />
      <WithdrawModal open={Boolean(withdrawBucket)} bucket={withdrawBucket} onClose={() => setWithdrawBucket(null)} onSuccess={refreshAll} />
      <TransferModal open={Boolean(transferBucket)} bucket={transferBucket} buckets={buckets} onClose={() => setTransferBucket(null)} onSuccess={refreshAll} />
      <ArchiveBucketDialog open={Boolean(archiveBucket)} bucket={archiveBucket} onClose={() => setArchiveBucket(null)} onSuccess={refreshAll} />
      <WatchlistSettingsModal
        open={watchlistOpen}
        buckets={buckets}
        selectedBucketIds={draftBucketIds}
        saving={watchlistSaving}
        onClose={() => setWatchlistOpen(false)}
        onToggleBucket={toggleDraftBucket}
        onSelectAll={() =>
          setDraftBucketIds(buckets.map((bucket) => Number(bucket.id)))
        }
        onClearAll={() => setDraftBucketIds([])}
        onSave={handleSaveWatchlist}
      />
    </section>
  );
};

export default SavingsDistribution;
