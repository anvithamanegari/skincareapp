let Purchases, LOG_LEVEL, PRODUCT_CATEGORY;
try {
  const rc = require("react-native-purchases");
  Purchases = rc.default;
  LOG_LEVEL = rc.LOG_LEVEL;
  PRODUCT_CATEGORY = rc.PRODUCT_CATEGORY;
} catch {
  Purchases = { setLogLevel: () => {}, configure: () => {}, getOfferings: async () => ({}), setAttributes: async () => {}, logIn: async () => {}, purchasePackage: async () => { throw new Error("Purchases not available"); } };
  LOG_LEVEL = { INFO: "INFO" };
  PRODUCT_CATEGORY = { SUBSCRIPTION: "SUBSCRIPTION" };
}
import { Platform } from "react-native";
import { create } from "zustand";
import { useCallback, useState } from "react";
import { useAuth } from "@/utils/auth/useAuth";

const useInAppPurchaseStore = create((set) => ({
  isReady: false,
  offerings: null,
  isSubscribed: false,
  setIsSubscribed: (isSubscribed) => set({ isSubscribed }),
  setOfferings: (offerings) => set({ offerings }),
  setIsReady: (isReady) => set({ isReady }),
}));

function useInAppPurchase() {
  const { auth } = useAuth();
  const {
    isReady,
    offerings,
    setOfferings,
    setIsSubscribed,
    isSubscribed,
    setIsReady,
  } = useInAppPurchaseStore();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const fetchSubscriptionStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/get-subscription-status", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to check subscription status");
      }
      const data = await response.json();
      const isActive = data.hasAccess;
      setIsSubscribed(isActive);
    } catch (error) {
      console.error("Error refetching subscription:", error);
      setIsSubscribed(false);
    }
  }, [setIsSubscribed]);

  const initiateInAppPurchase = useCallback(async () => {
    try {
      Purchases.setLogLevel(LOG_LEVEL.INFO);

      const apiKey =
        process.env.EXPO_PUBLIC_CREATE_ENV === "DEVELOPMENT"
          ? process.env.EXPO_PUBLIC_REVENUE_CAT_TEST_STORE_API_KEY
          : Platform.select({
              ios: process.env.EXPO_PUBLIC_REVENUE_CAT_APP_STORE_API_KEY,
              android: process.env.EXPO_PUBLIC_REVENUE_CAT_PLAY_STORE_API_KEY,
              web: process.env.EXPO_PUBLIC_REVENUE_CAT_TEST_STORE_API_KEY,
            });

      if (apiKey) {
        Purchases.configure({
          apiKey: apiKey,
        });

        await Promise.allSettled([
          Purchases.getOfferings().then(setOfferings),
          fetchSubscriptionStatus(),
        ]);
      }
    } catch (error) {
      console.warn("Failed to initialize RevenueCat:", error);
    } finally {
      setIsReady(true);
    }
  }, [setIsReady, setOfferings, fetchSubscriptionStatus]);

  const getAvailableSubscriptions = useCallback(() => {
    const offering = offerings?.current;

    if (!offering) {
      throw new Error("No offering found");
    }
    return offering.availablePackages.filter(
      (pkg) => pkg.product.productCategory === PRODUCT_CATEGORY.SUBSCRIPTION,
    );
  }, [offerings]);

  const startSubscription = useCallback(
    async ({ subscription }) => {
      try {
        setIsPurchasing(true);
        if (!auth?.user?.id) {
          throw new Error("User not authenticated");
        }
        await Purchases.setAttributes({ userId: auth.user.id });
        await Purchases.logIn(auth.user.id);
        await Purchases.purchasePackage(subscription);
        await fetchSubscriptionStatus();
        return true;
      } catch (error) {
        console.error("Failed to start subscription:", error);
        return false;
      } finally {
        setIsPurchasing(false);
      }
    },
    [auth, setIsPurchasing, fetchSubscriptionStatus],
  );

  return {
    isReady,
    initiateInAppPurchase,
    getAvailableSubscriptions,
    startSubscription,
    isSubscribed,
    isPurchasing,
  };
}

export default useInAppPurchase;
