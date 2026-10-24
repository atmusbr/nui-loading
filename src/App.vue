<script setup>
import { ref, computed, onMounted } from "vue";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import { applyTheme } from "@utils/applyTheme";
import Version1 from "@components/loading/Version1.vue";
import Version2 from "@components/loading/Version2.vue";
import ModernLayout from "@components/loading/ModernLayout.vue";

const video = ref("");
const settings = useSettingsStore();
const loadingComplete = ref(false);

// Layout da tela de loading conforme o modelo configurado no tema.
const layout = computed(() => {
  switch (theme.value.loading?.model) {
    case 1:
    default:
      return Version1;
    case 2:
      return Version2;
    case 3:
    case 4:
      return ModernLayout;
  }
});

useNuiEvent("loadProgress", (data) => {
  if (loadingComplete.value) return;
  const fraction = Number(data.loadFraction);
  if (Number.isFinite(fraction)) {
    // O progresso nativo termina antes do encerramento manual da loadscreen.
    settings.progress = Math.max(0, Math.min(99, 100 * fraction));
  }
});

useNuiEvent("loadingComplete", () => {
  loadingComplete.value = true;
  settings.progress = 100;
});

// Dados entregues pelo client antes da NUI carregar (vídeo, redes, playlist,
// atalhos, tema).
const init = () => {
  const data = window.nuiHandoverData;
  if (!data) return;

  if (data.video) video.value = data.video;
  if (data.socials) settings.socials = data.socials;
  if (typeof data.autoplay === "boolean") settings.autoplay = data.autoplay;
  if (data.playlist && Array.isArray(data.playlist)) {
    settings.playlist = [];
    for (const track of data.playlist)
      settings.playlist.push({ ...track, howl: null });
  }
  if (data.shortcuts) settings.shortcuts = data.shortcuts;
  if (data.theme)
    applyTheme(data.theme, {
      main: {
        rgb: true,
        fromTo: true,
        hover: true,
        grayscaleCheck: true,
        default: "#5865f2",
      },
      mainText: { rgb: true, default: "#ffffff" },
      loading: {
        variable: "loading",
        default: { mode: "dark", model: 2, progress: true },
      },
    });
};

onMounted(() => {
  if (window.nuiHandoverData) init();
  else if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else setTimeout(init, 100);
});
</script>

<template>
  <div
    class="loading-root size-full flex items-center justify-center"
    :class="{
      'is-light': theme.loading?.mode === 'light',
      'is-grayscale': theme.grayscale,
    }"
  >
    <video
      :src="`./video/${video}`"
      autoplay
      muted
      loop
      class="fixed top-0 left-0 size-full object-cover object-center"
    />
    <component :is="layout" />
  </div>
</template>
