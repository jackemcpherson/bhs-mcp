import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as RemovalPolicy from "alchemy/RemovalPolicy";
import * as Effect from "effect/Effect";

const ACCOUNT_ID = "3fe79ca9bd3dfd5397249c39ec674a25";
const ZONE_ID = "394852d08155af9e73539f926f4cd4f4";

export default Alchemy.Stack(
  "bhs-mcp",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state({ accountId: ACCOUNT_ID }),
  },
  Effect.gen(function* () {
    const worker = yield* Cloudflare.Worker("bhs-mcp", {
      name: "bhs-mcp",
      main: "./src/index.ts",
      compatibility: {
        date: "2026-04-01",
        flags: ["no_nodejs_compat"],
      },
      subdomain: {
        enabled: false,
        previewsEnabled: false,
      },
      routes: [
        {
          pattern: "bhs.jackemcpherson.com/mcp*",
          zoneId: ZONE_ID,
        },
      ],
      observability: {
        enabled: true,
        headSamplingRate: 1,
        logs: {
          enabled: true,
          invocationLogs: true,
          persist: true,
          headSamplingRate: 1,
        },
        traces: {
          enabled: false,
          persist: true,
          headSamplingRate: 1,
        },
      },
      env: {
        LOADER: Cloudflare.WorkerLoader("LOADER"),
      },
    }).pipe(RemovalPolicy.protect());

    return {
      workerName: worker.workerName,
    };
  }),
);
