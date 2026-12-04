/**
 * Configuratie die per publicatie kan verschillen.
 */
window.MOVEHUB = window.MOVEHUB || {};

MOVEHUB.CONFIG = {
  /**
   * Webadres van de app, zoals het in deelteksten en op de deelkaart staat.
   * Leeg laten = het adres van de pagina zelf. Dat werkt automatisch op GitHub Pages
   * (bijv. https://<organisatie>.github.io/beweegdobbelsteen/).
   * Komt de app op een eigen adres, vul het hier in, bijv.
   * 'https://www.move-hub.nl/beweegdobbelsteen'.
   */
  appUrl: '',

  /** Gebruikt als de pagina lokaal wordt geopend (file://) en appUrl leeg is. */
  fallbackUrl: 'https://www.move-hub.nl'
};

/** Geeft het adres dat gedeeld wordt. */
MOVEHUB.appUrl = function () {
  if (MOVEHUB.CONFIG.appUrl) return MOVEHUB.CONFIG.appUrl;
  if (/^https?:$/.test(window.location.protocol)) return window.location.origin + window.location.pathname;
  return MOVEHUB.CONFIG.fallbackUrl;
};
