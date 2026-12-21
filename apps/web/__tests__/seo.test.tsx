import { describe, expect, it } from "vitest";
import { SoftwareApplicationJsonLd } from "@/components/JsonLd";
import sitemap from "@/app/sitemap";

describe("public search metadata", () => {
  it("describes the application without inventing customer ratings", () => {
    const element = SoftwareApplicationJsonLd();
    const schema = JSON.parse(element.props.dangerouslySetInnerHTML.__html);
    expect(schema["@type"]).toBe("SoftwareApplication");
    expect(schema.offers.priceCurrency).toBe("SAR");
    expect(schema).not.toHaveProperty("aggregateRating");
  });

  it("lists public guides and omits the noindex login page", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toEqual(expect.arrayContaining([
      "https://daftar1.com/",
      "https://daftar1.com/guides/",
      "https://daftar1.com/guides/cake-cost-calculator/",
      "https://daftar1.com/privacy/",
    ]));
    expect(urls).not.toContain("https://daftar1.com/login/");
  });
});
