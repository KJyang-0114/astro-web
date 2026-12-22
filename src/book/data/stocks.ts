// 每一頁的染色紙。網頁底色（PortfolioLayout）和立體書場景（scripts/paper）讀同一份。
export const stocks: Record<string, string> = {
  home: "#95432d", projects: "#335f49", about: "#6a3550", resume: "#5f4838", now: "#7d5628", ai: "#1f5f60", contact: "#82343f", play: "#575a36", missing: "#574760",
  discord: "#56426a", sift: "#35604a", rl: "#7c5b2b", website: "#95432d", "synk-atelier": "#7c3453", weilspa: "#52634a", clipboard: "#1f6462", "element-remover": "#87393a", character: "#6f4c30", nyx: "#444a3c",
  robot: "#3b5f4c", chess: "#6a3550",
};
export const stockFor = (name: string) => stocks[name] ?? stocks.home;
