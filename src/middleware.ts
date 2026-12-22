import { defineMiddleware } from "astro:middleware";

// 立體書版（/book）和青花版共用同一份資料，資料裡的站內連結都寫 /projects 這種網址。
// 產生 /book 的頁面時，在這裡統一加上 /book，讀者才不會翻到一半跳回青花版。
// Studio、下載檔和標了 data-out 的連結維持原樣。
const personal = /^\/(?:$|[?#]|(?:en\/)?(?:projects|resume)(?:[/?#]|$)|(?:about|now|ai|contact|play)(?:[/?#]|$))/;

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!/^\/book(?:\/|$)/.test(url.pathname) || !response.headers.get("content-type")?.includes("text/html")) return response;
  const html = (await response.text()).replace(/<a\b[^>]*>/g, (tag) =>
    tag.includes("data-out") ? tag : tag.replace(/(\shref=")([^"]*)"/, (whole, start: string, href: string) => (personal.test(href) ? `${start}/book${href === "/" ? "" : href}"` : whole)),
  );
  return new Response(html, { status: response.status, headers: response.headers });
});
