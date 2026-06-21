import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import isBrowser from "@utils/isBrowser";
import "./style.css";

async function bootstrap() {
  // Mock de NUI só no navegador em dev — em produção o branch é código morto
  // e o módulo nem entra no bundle.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser"); // seta nuiHandoverData ANTES do mount
  }
  createApp(App).use(createPinia()).mount("#app");
}

bootstrap();
