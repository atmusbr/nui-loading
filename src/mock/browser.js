/**
 * Mock de ambiente NUI (FiveM) para a tela de loading rodar no navegador
 * durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, e o client nunca entrega o
 * `window.nuiHandoverData` (vídeo, redes, playlist, atalhos, tema) nem dispara
 * o evento `loadProgress`. Este módulo simula tudo isso — o tema é puxado do
 * mesmo `theme.json` do CDN que o client usaria.
 *
 * Todo o corpo fica atrás de `import.meta.env.DEV && isBrowser()`, então em
 * produção (`vite build`) vira código morto e some do bundle, e dentro do CEF
 * do FiveM (`window.invokeNative`) não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "loading";
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Stub do resource name (applyTheme usa pra ler overrides de tema).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Tema real do CDN (mesmo JSON que o client entregaria). top-level await:
  //    bootstrap faz `await import()` → o mount só ocorre com o tema já pronto.
  //    Em produção este módulo sai do bundle, então não há `iife` aqui.
  let theme = {
    main: "#5865f2",
    mainText: "#ffffff",
    loading: { mode: "dark", model: 2, progress: true },
  };
  try {
    const res = await fetch(THEME_URL);
    theme = await res.json();
  } catch (err) {
    console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
  }

  // 3) Handover data — o que o client entrega ANTES da NUI montar. Vídeo e
  //    músicas vêm de /public (servidos em ./video e ./audio pelo dev server).
  window.nuiHandoverData = {
    video: "video.webm",
    autoplay: true,
    socials: [
      { type: "discord", url: "https://discord.gg/exemplo" },
      { type: "instagram", url: "https://instagram.com/exemplo" },
      { type: "youtube", url: "https://youtube.com/@exemplo" },
      { type: "tiktok", url: "https://tiktok.com/@exemplo" },
    ],
    playlist: [
      { artist: "Atmus", name: "É NA ATMUS", file: "music1.mp3" },
      { artist: "Atmus", name: "BASE NO JEITO", file: "music2.mp3" },
      { artist: "Atmus", name: "AQUI NÃO TEM PESADELO", file: "music3.mp3" },
    ],
    shortcuts: {
      F1: "Abrir mapa",
      M: "Menu de música",
      TAB: "Inventário",
      SPACEBAR: "Pular",
    },
    theme,
  };

  // 3) Favicon + fundo (fallback atrás do vídeo enquanto ele não carrega).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Eventos NUI no formato `{ eventName, ...data }` (mesmo que useNuiEvent lê).
  const send = (eventName, data = {}) =>
    window.postMessage({ eventName, ...data }, "*");

  const loadProgress = (fraction) =>
    send("loadProgress", { loadFraction: Math.max(0, Math.min(1, fraction)) });

  window.nui = {
    send,
    loadProgress,
    // Anima a barra de 0 → 100% em ~`ms` milissegundos.
    fill: (ms = 8000) => {
      const steps = 40;
      let i = 0;
      const id = setInterval(() => {
        i += 1;
        loadProgress(i / steps);
        if (i >= steps) clearInterval(id);
      }, ms / steps);
    },
  };

  // Dispara o progresso simulado depois que os listeners (onMounted) existem.
  const seed = () => {
    window.nui.fill();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.loadProgress(0.5)          // barra em 50%",
        "  nui.fill(8000)                 // anima 0 → 100% em 8s",
        "  nui.send('loadProgress', { loadFraction: 1 })  // evento cru",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}
