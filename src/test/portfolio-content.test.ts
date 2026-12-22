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

  it("links ESDBD to its supplied live website and retains the bundled F4F preview", () => {
    const esdbd = projects.find((project) => project.slug === "esdbd");
    expect(esdbd?.previewUrl).toBe("https://esdbd.xyz");
    expect(esdbd?.previewType).toBe("external");
    expect(projects.find((project) => project.slug === "f4f-arena")?.previewType).toBe("bundled");
  });
});