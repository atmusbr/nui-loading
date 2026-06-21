import { defineStore } from "pinia";
import { ref } from "vue";

/**
 * Dados entregues pelo client via `nuiHandoverData` (vídeo de fundo, redes
 * sociais, playlist de músicas, atalhos) + progresso de carregamento.
 */
export const useSettingsStore = defineStore("settings", () => ({
  display: ref(false),
  progress: ref(0),
  autoplay: ref(false),
  socials: ref([]),
  playlist: ref([]),
  shortcuts: ref({}),
}));
