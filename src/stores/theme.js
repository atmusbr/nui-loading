import { ref } from "vue";

/**
 * Estado reativo de tema/config visual da tela de loading. Preenchido por
 * `applyTheme` a partir do `window.nuiHandoverData.theme`: define as CSS vars
 * de cor e variáveis como `grayscale` e `loading` (mode/model/progress).
 */
export const theme = ref({});
