import { theme } from "@stores/theme";
import useColors from "@utils/useColors";
const { hexToRgb, rgbToHsl, hslToRgb, darkenColor } = useColors;

/**
 * Aplica o tema entregue pelo client (`nuiHandoverData.theme`) sobre as CSS
 * vars do documento e preenche o store `theme`.
 *
 * Para cada entrada da config:
 *  - `rgb`            → escreve `--<key>` como "r g b" e, se houver override em
 *                       `theme.scripts[resource][key]`, usa esse valor.
 *  - `fromTo`         → deriva `--from`/`--to` a partir do tom (hue) da cor.
 *  - `hover`          → escreve `--<key>Hover` escurecido 20%.
 *  - `grayscaleCheck` → marca `theme.grayscale` quando a cor é dessaturada.
 *  - `variable`       → guarda o valor cru em `theme[variable]` (ex.: loading).
 *
 * @param {Record<string, any>} themeData
 * @param {Record<string, any>} config
 */
export async function applyTheme(themeData, config) {
  const fromHsl = rgbToHsl(31, 6, 3);
  const toHsl = rgbToHsl(18, 4, 2);
  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  const dig = (obj, path) =>
    path.reduce(
      (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
      obj,
    );

  for (const key in config) {
    const entry = config[key];
    if (!entry) continue;

    const path = key.split("-");
    let value = dig(themeData, path);

    if (entry.rgb && path[0] && themeData.scripts?.[resource]?.[path[0]]) {
      const override = dig(themeData.scripts[resource], path);
      if (typeof override === "string") value = override;
    }

    if (value === null || value === undefined || value === "")
      value = entry.default;

    if (entry.variable) theme.value[entry.variable] = value;

    if (typeof value === "string") {
      const rgb = hexToRgb(value);
      if (!rgb) continue;
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

      if (entry.rgb)
        document.documentElement.style.setProperty(
          `--${key}`,
          `${rgb.r} ${rgb.g} ${rgb.b}`,
        );

      if (entry.fromTo) {
        const from = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : toHsl.s, toHsl.l);
        const to = hslToRgb(hsl.h, hsl.s === 0 ? hsl.s : fromHsl.s, fromHsl.l);
        document.documentElement.style.setProperty(
          "--from",
          `${from.r} ${from.g} ${from.b}`,
        );
        document.documentElement.style.setProperty(
          "--to",
          `${to.r} ${to.g} ${to.b}`,
        );
      }

      if (entry.grayscaleCheck && hsl.s === 0) theme.value.grayscale = true;

      if (entry.hover) {
        const hover = darkenColor(rgb.r, rgb.g, rgb.b, 20);
        if (hover)
          document.documentElement.style.setProperty(
            `--${key}Hover`,
            `${hover.r} ${hover.g} ${hover.b}`,
          );
      }
    }
  }
}
