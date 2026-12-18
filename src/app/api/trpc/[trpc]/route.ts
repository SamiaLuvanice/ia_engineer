import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/server/trpc/appRouter";
import { getCurrentAccount } from "@/server/services/auth/session";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async () => ({
      account: await getCurrentAccount(),
    }),
  });

export { handler as GET, handler as POST };
