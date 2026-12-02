import { isModelTierUnlockedForFree } from "../solider-model-tiers";
import { isCloudAgentUnlockedForFree } from "../solider-cloud-agent";
import {
  normalizeSelectedModelForSubscription,
  normalizeSelectedModelOverrideForSubscription,
} from "@/types/chat";

describe("Solider is free for everyone", () => {
  it("never locks model choice or cloud Agent behind a plan", () => {
    expect(isModelTierUnlockedForFree()).toBe(true);
    expect(isCloudAgentUnlockedForFree()).toBe(true);
  });

  it("keeps the model a free account picked", () => {
    expect(normalizeSelectedModelForSubscription("hackerai-pro", "free")).toBe(
      "hackerai-pro",
    );
    expect(
      normalizeSelectedModelOverrideForSubscription("hackerai-max", "free"),
    ).toBe("hackerai-max");
  });
});
