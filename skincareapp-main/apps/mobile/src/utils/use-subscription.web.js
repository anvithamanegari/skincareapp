// Web stub — react-native-purchases is native-only and cannot run in a browser.
// Metro automatically uses this file instead of use-subscription.js on web.

export function useSubscription() {
  return {
    isSubscribed: false,
    data: false,
    loading: false,
    initiateSubscription: async () => false,
    refetchSubscription: async () => {},
    refetch: async () => {},
    isPurchasing: false,
    isReady: true,
  };
}

export default useSubscription;
