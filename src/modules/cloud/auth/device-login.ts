import { Clock, DateTime, Effect } from "effect";
import { openBrowser } from "../../../core/cli/interaction.ts";
import { notice } from "../../../core/cli/output.ts";
import { pollForTokens, requestDeviceCode } from "./device-grant.ts";
import { Session } from "./session.ts";

const FINISHED_GRANT = [
  "API_ERROR",
  "AUTH_DEVICE_ACCESS_DENIED",
  "AUTH_DEVICE_CODE_EXPIRED",
] as const;

// Reuses a still-valid pending code, so an agent that was interrupted while the person
// was approving does not invalidate the link it already showed them.
export const deviceLogin = (openInBrowser: boolean) =>
  Effect.gen(function* () {
    const session = yield* Session;
    const pending = yield* session.pendingGrant;

    const now = yield* Clock.currentTimeMillis;

    const grant =
      pending !== undefined && pending.expiresAt - 30_000 > now
        ? pending
        : yield* requestDeviceCode;

    if (grant !== pending) {
      yield* session.savePendingGrant(grant);
    }

    const url = grant.verificationUriComplete ?? grant.verificationUri;
    const opened = openInBrowser ? yield* openBrowser(url) : false;
    yield* notice(
      [
        opened
          ? "To log in, approve the request in the browser window that just opened:"
          : "To log in, open this link in your browser and approve the request:",
        `  ${url}`,
        `  Check that the page shows the code ${grant.userCode}.`,
        "Waiting for approval… (Ctrl+C to cancel)",
      ].join("\n"),
      {
        event: "login",
        expiresAt: DateTime.formatIso(DateTime.makeUnsafe(grant.expiresAt)),
        userCode: grant.userCode,
        verificationUrl: url,
      }
    );

    const tokens = yield* pollForTokens(grant).pipe(
      // A denied, expired or refused grant can never be approved; the next login must
      // ask for a new one. A network failure or Ctrl+C keeps it for the next run.
      Effect.tapErrorTag(FINISHED_GRANT, () => session.clearPendingGrant)
    );

    yield* session.saveLogin(tokens);
    yield* session.clearPendingGrant;
  });
