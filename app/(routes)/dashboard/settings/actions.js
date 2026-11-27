
"use server";

import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

import { db } from "@/utils/dbconfig";
import { UserSettings } from "@/utils/schema";

const SUPPORTED_CURRENCIES = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "CAD",
  "AUD",
  "JPY",
  "SGD",
  "CHF",
];

export async function getCurrencySettings() {
  try {
    const user = await currentUser();

    if (!user?.emailAddresses?.[0]?.emailAddress) {
      return { success: false, currency: "INR" };
    }

    const email = user.emailAddresses[0].emailAddress;

    const result = await db
      .select()
      .from(UserSettings)
      .where(eq(UserSettings.createdBy, email))
      .limit(1);

    return {
      success: true,
      currency: result[0]?.currency || "INR",
    };
  } catch (error) {
    console.error("Get currency settings error:", error);
    return { success: false, currency: "INR" };
  }
}

export async function saveCurrencySettings(currency) {
  try {
    const user = await currentUser();

    if (!user?.emailAddresses?.[0]?.emailAddress) {
      return { success: false, message: "Please sign in first." };
    }

    if (!SUPPORTED_CURRENCIES.includes(currency)) {
      return { success: false, message: "Invalid currency selected." };
    }

    const email = user.emailAddresses[0].emailAddress;

    await db
      .insert(UserSettings)
      .values({
        createdBy: email,
        currency,
      })
      .onConflictDoUpdate({
        target: UserSettings.createdBy,
        set: {
          currency,
          updatedAt: new Date(),
        },
      });

    return {
      success: true,
      message: "Currency settings saved successfully!",
    };
  } catch (error) {
    console.error("Save currency settings error:", error);

    return {
      success: false,
      message: "Unable to save currency settings.",
    };
  }
}
