import { getCurrentInstance, onMounted, onBeforeUnmount } from "vue";

const handlers = new Map();
let isListenerRegistered = false;
let messageListener = null;

/**
 * Registra um handler para mensagens NUI no formato `{ eventName, ...data }`.
 * O callback recebe o restante do payload (sem `eventName`). Remove-se
 * automaticamente no unmount.
 * @param {string} eventName
 * @param {(data: any) => void} callback
 * @returns {() => void}
 */
export function useNuiEvent(eventName, callback) {
  const instance = getCurrentInstance();

  const register = () => {
    if (!isListenerRegistered) {
      messageListener = (event) => {
        const { eventName: name, ...data } = event.data ?? {};
        const set = handlers.get(name);
        if (set?.size) set.forEach((cb) => cb(data));
      };
      window.addEventListener("message", messageListener);
      isListenerRegistered = true;
    }
    if (!handlers.has(eventName)) handlers.set(eventName, new Set());
    handlers.get(eventName).add(callback);
  };

  const unregister = () => {
    const set = handlers.get(eventName);
    if (set) {
      set.delete(callback);
      if (set.size === 0) handlers.delete(eventName);
    }
    if (isListenerRegistered && handlers.size === 0 && messageListener) {
      window.removeEventListener("message", messageListener);
      isListenerRegistered = false;
      messageListener = null;
    }
  };

  if (instance) {
    onMounted(register, instance);
    onBeforeUnmount(unregister, instance);
  } else {
    register();
  }

  return unregister;
}
