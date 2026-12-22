import { describe, expect, it } from "vitest";
import { projects } from "@/lib/projects";

describe("portfolio project truth", () => {
  it("keeps the six requested projects in the owner's order", () => {
    expect(projects.map((project) => project.name)).toEqual([
      "ESDBD",
      "F4F Arena",
      "International Top Up Zone",
      "FAIKS AI",
      "FAIKS AGENCY",
      "FAIPAY",
    ]);
  });

  it("only advertises the bundled F4F site as an available preview", () => {
    expect(projects.filter((project) => project.previewUrl !== null).map((project) => project.slug)).toEqual(["f4f-arena"]);
    expect(projects.find((project) => project.slug === "f4f-arena")?.previewType).toBe("bundled");
  });
});