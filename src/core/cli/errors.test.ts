import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { type Failure, fail } from "./errors.ts";
import { failureEnvelope } from "./output.ts";

const lookUp = (name: string) =>
  Effect.gen(function* () {
    if (name === "") {
      return yield* fail("AUTH_REQUIRED", "Not logged in.");
    }

    return yield* fail("NOT_FOUND", `No store "${name}".`);
  });

describe("failures", () => {
  it("are tagged with their error code, which the envelope reports", () => {
    const failure = fail("NOT_FOUND", "Nothing here.");

    expect(failure._tag).toBe("NOT_FOUND");
    expect(failureEnvelope(failure)).toStrictEqual({
      error: {
        code: "NOT_FOUND",
        message: "Nothing here.",
        retry: false,
        suggestion: null,
      },
      ok: false,
    });
  });

  it("leave the error type once their code is caught", async () => {
    // The annotation is the check: AUTH_REQUIRED is gone from the error type.
    const recovered: Effect.Effect<string, Failure<"NOT_FOUND">> = lookUp(
      ""
    ).pipe(Effect.catchTag("AUTH_REQUIRED", () => Effect.succeed("guest")));

    expect(await Effect.runPromise(recovered)).toBe("guest");

    // @ts-expect-error A failure's code is its tag; recover with catchTag.
    expect(fail("NOT_FOUND", "x").code).toBeUndefined();
  });
});
