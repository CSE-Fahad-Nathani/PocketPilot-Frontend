import api from "./api";

export const getBucketWatchlist = async () => {
  const response = await api.post("/saving-buckets/watchlist", {});
  return response.data;
};

export const saveBucketWatchlist = async (bucketIds) => {
  const response = await api.post("/saving-buckets/watchlist/save", {
    bucketIds,
  });
  return response.data;
};
