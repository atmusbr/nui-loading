<script setup>
import { ref, watch } from "vue";
import { useMouseInElement, useVModel, useEventListener } from "@vueuse/core";
import { theme } from "@stores/theme";

const props = defineProps({
  min: { default: 0 },
  max: { default: 100 },
  modelValue: {},
});
const emit = defineEmits(["update:modelValue"]);

const scrubber = ref();
const dragging = ref(false);
const pendingValue = ref(0);

useEventListener("mouseup", () => (dragging.value = false));

const value = useVModel(props, "modelValue", emit);
const { elementX, elementWidth } = useMouseInElement(scrubber);

watch([dragging, elementX], () => {
  const ratio = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  pendingValue.value = ratio * props.max;
  if (dragging.value) value.value = pendingValue.value;
});
</script>

<template>
  <div
    ref="scrubber"
    class="relative h-1.5 rounded-full cursor-pointer select-none bg-white/10"
    @mousedown="dragging = true"
  >
    <div class="relative overflow-hidden h-full w-full rounded-full">
      <div
        :class="[
          'relative h-full w-full rounded-full',
          theme.grayscale ? 'bg-white' : 'bg-main',
        ]"
        :style="{ transform: `translateX(${(value / max) * 100 - 100}%)` }"
      ></div>
    </div>
    <div
      :class="[
        'absolute inset-0 hover:opacity-100 opacity-0',
        { '!opacity-100': dragging },
      ]"
    >
      <slot
        :pendingValue="pendingValue"
        :position="`${Math.max(0, Math.min(elementX, elementWidth))}px`"
      />
    </div>
  </div>
</template>
