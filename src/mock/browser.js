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
import { theme as activeTheme } from "@stores/theme";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "loading";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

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
    loading: {
      mode: "dark",
      model: 2,
      progress: true,
      title: "Cidade",
      rating: { age: 18, label: "CLASSIFICAÇÃO INDICATIVA", description: "Violência, Drogas, Conteúdo sexual" },
    },
  };
  try {
    const res = await fetch(THEME_URL);
    theme = await res.json();
  } catch (err) {
    console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
  }

  // 3) Handover data — o que o client entrega ANTES da NUI montar. Vídeo e
  //    músicas vêm de /public (servidos em ./video e ./audio pelo dev server).
  const params = new URLSearchParams(window.location.search);
  const previewModel = Number(params.get("model"));
  if ([1, 2, 3, 4, 5].includes(previewModel)) {
    theme.loading = { ...theme.loading, model: previewModel };
  }
  if (params.get("progress") === "false") {
    theme.loading = { ...theme.loading, progress: false };
  }
  if (["light", "dark"].includes(params.get("mode"))) {
    theme.loading = { ...theme.loading, mode: params.get("mode") };
  }
  if (params.get("grayscale") === "true") {
    theme.main = "#e5e5e5";
    theme.mainText = "#111111";
    theme.scripts = {
      ...theme.scripts,
      loading: {
        ...theme.scripts?.loading,
        main: theme.main,
        mainText: theme.mainText,
      },
    };
  }
  window.nuiHandoverData = {
    video: "video.webm",
    autoplay: params.get("autoplay") !== "false",
    socials: [
      { type: "discord", url: "https://discord.gg/exemplo" },
      { type: "instagram", url: "https://instagram.com/exemplo" },
      { type: "youtube", url: "https://youtube.com/@exemplo" },
      { type: "tiktok", url: "https://tiktok.com/@exemplo" },
    ],
    playlist: [
      { artist: "Cartoon, Jéja (feat. Daniel Levi)", name: "On & On", file: "on_on.mp3" },
      { artist: "Spektrem", name: "Shine", file: "shine.mp3" },
    ],
    shortcuts: {
      F1: "Abrir mapa",
      M: "Menu de música",
      TAB: "Inventário",
      SPACEBAR: "Pular",
    },
    theme,
  };

  if (params.get("empty") === "true") {
    window.nuiHandoverData.playlist = [];
    window.nuiHandoverData.socials = [];
    window.nuiHandoverData.shortcuts = {};
  }
  if (params.get("socials") === "false") window.nuiHandoverData.socials = [];
  if (["all", "first"].includes(params.get("audioError"))) {
    window.nuiHandoverData.playlist = window.nuiHandoverData.playlist.map(
      (track, index) => ({
        ...track,
        file:
          params.get("audioError") === "all" || index === 0
            ? "missing-test-track.mp3"
            : track.file,
      }),
    );
  }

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
    model: (model) => {
      if ([1, 2, 3, 4, 5].includes(model)) {
        activeTheme.value.loading = { ...activeTheme.value.loading, model };
      }
    },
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
    if (params.has("fraction")) loadProgress(Number(params.get("fraction")));
    else window.nui.fill();

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.model(3)                  // modelos 1 a 5; também ?model=3 na URL",
        "  nui.loadProgress(0.5)          // barra em 50%",
        "  nui.fill(8000)                 // anima 0 → 100% em 8s",
        "  nui.send('loadProgress', { loadFraction: 1 })  // evento cru",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}
