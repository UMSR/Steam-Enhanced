/*
 * Localisation for the theme's own settings. English remains in the source files and is the
 * fallback; locale files register display strings here without changing setting keys or values.
 */
(() => {
  if (window.__seSettingsI18n) return;

  const SE = window.__se;
  const locales = new Map();
  let language = 'english';
  let applied = '';

  const format = (value, vars) =>
    Object.entries(vars || {}).reduce(
      (text, [key, replacement]) => text.replaceAll(`{${key}}`, String(replacement)),
      value
    );

  const apply = () => {
    if (applied === language) return;
    const locale = locales.get(language);
    const schema = window.__seSettingsSchemaParts?.SCHEMA;
    const palette = window.__seSettingsPaletteParts;
    if (!locale || !schema || !palette) return;

    for (const item of schema) {
      if (item.section && locale.sections?.[item.section]) item.section = locale.sections[item.section];
      const translated = locale.settings?.[item.key];
      if (translated) [item.label, item.hint] = translated;
      for (const choice of item.values) {
        choice.label = locale.settingChoices?.[item.key]?.[choice.v] || locale.choices?.[choice.v] || choice.label;
      }
    }

    for (const preset of palette.PRESETS) {
      preset.label = locale.presets?.[preset.v] || preset.label;
      preset.group = locale.moods?.[preset.group] || preset.group;
    }
    const paletteItem = schema.find((item) => item.key === 'palette');
    for (const choice of paletteItem?.values || []) {
      choice.label = locale.presets?.[choice.v] || locale.choices?.[choice.v] || choice.label;
    }
    for (const token of palette.PALETTE_TOKENS) {
      const translated = locale.tokens?.[token.key];
      if (translated) [token.label, token.group] = translated;
    }
    applied = language;
  };

  const api = {
    register(name, locale) {
      locales.set(name, locale);
      apply();
    },
    text(key, fallback, vars) {
      return format(locales.get(language)?.ui?.[key] || fallback, vars);
    },
    get language() {
      return language;
    },
    ready: null,
  };
  window.__seSettingsI18n = api;

  api.ready = Promise.resolve(SE.run(() => SteamClient.Settings.GetCurrentLanguage()))
    .then((value) => {
      language = typeof value === 'string' ? value.toLowerCase() : 'english';
      apply();
      return language;
    })
    .catch(() => 'english');
})();

