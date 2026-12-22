/** 換頁時只換內容、不重新載入，所以每一頁的程式都用這個掛上：先跑一次，之後每次換頁再跑。signal 在離開那一頁時中止。 */
export function onPage(run: (signal: AbortSignal) => void) {
  let life = new AbortController(); run(life.signal);
  document.addEventListener("astro:after-swap", () => { life.abort(); life = new AbortController(); run(life.signal); });
}
