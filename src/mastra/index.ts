import { Mastra } from "@mastra/core";
import { productSummaryAgent } from "./agents/product-summary-agent";

export const mastra = new Mastra({
  agents: { productSummaryAgent },
});
