import { describe, expect, it } from "vitest";
import { firstGraphQLError } from "./errors";

describe("firstGraphQLError", () => {
  it("returns the first GraphQL message", () => {
    expect(
      firstGraphQLError({
        errors: [
          {
            message: "Email already used in this company",
            extensions: { code: "CONFLICT" },
          },
        ],
      }),
    ).toBe("Este e-mail já foi cadastrado nesta empresa.");
  });

  it("returns the native error message", () => {
    expect(firstGraphQLError(new Error("Network request failed"))).toBe(
      "Network request failed",
    );
  });

  it("falls back for unknown values", () => {
    expect(firstGraphQLError(null)).toBe(
      "Não foi possível concluir a operação.",
    );
  });
});
