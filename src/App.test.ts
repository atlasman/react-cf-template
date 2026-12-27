import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the template validation page", () => {
    const html = renderToStaticMarkup(createElement(App));

    expect(html).toContain("react-cf-template");
    expect(html).toContain("Cloudflare Workers");
  });
});
