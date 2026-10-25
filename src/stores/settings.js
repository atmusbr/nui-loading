import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";

/**
 * Dados entregues pelo client via `nuiHandoverData` (vídeo de fundo, redes
 * sociais, playlist de músicas, atalhos) + progresso de carregamento.
 */
export const useSettingsStore = defineStore("settings", () => {
  const playlist = ref([]);
  const shortcuts = ref({});
  const musicUnavailable = ref(false);
  const hasMusic = computed(() => !musicUnavailable.value && playlist.value.some(track => typeof track?.file === "string" && track.file.trim()));
  const hasShortcuts = computed(() => Object.values(shortcuts.value ?? {}).some(value => typeof value === "string" && value.trim()));
  watch(playlist, () => { musicUnavailable.value = false; }, { deep: true });
  return {
  display: ref(false),
  progress: ref(0),
  autoplay: ref(false),
  socials: ref([]),
  playlist,
  shortcuts,
  musicUnavailable,
  hasMusic,
  hasShortcuts,
  };
});
