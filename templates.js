// Estructuras de Plantillas de Email y Configuración de Bloques de la UNSAM

function hexToRgb(hex) {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

function rgbToHex({ r, g, b }) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

function mixRgb(c1, c2, weight2) {
  const w1 = 1 - weight2;
  return {
    r: c1.r * w1 + c2.r * weight2,
    g: c1.g * w1 + c2.g * weight2,
    b: c1.b * w1 + c2.b * weight2
  };
}

function getRelativeLuminance({ r, g, b }) {
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getCustomAlertPalette(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;

  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 0, g: 0, b: 0 };
  const darkSlate = { r: 30, g: 41, b: 59 };
  const lum = getRelativeLuminance(rgb);

  if (lum > 0.50) {
    // Colores pastel / claros (ej. fila 5 de la paleta EEyN)
    return {
      bgColor: rgbToHex(rgb),
      borderColor: rgbToHex(mixRgb(rgb, black, 0.42)),
      textColor: rgbToHex(mixRgb(rgb, black, 0.58)),
      bodyColor: '#334155'
    };
  }

  // Colores institucionales intensos o medios
  const titleColor = lum > 0.30
    ? rgbToHex(mixRgb(rgb, black, 0.38))
    : lum > 0.16
      ? rgbToHex(mixRgb(rgb, black, 0.25))
      : rgbToHex(rgb);

  return {
    bgColor: rgbToHex(mixRgb(rgb, white, 0.88)),
    borderColor: rgbToHex(rgb),
    textColor: titleColor,
    bodyColor: rgbToHex(mixRgb(rgb, darkSlate, 0.72))
  };
}

export const DEFAULT_CURRICULUM_COLUMNS = [
  { key: 'name', label: 'Cód. / Asignatura', align: 'left' },
  { key: 'duration', label: 'Dedicación', align: 'center' },
  { key: 'weekly', label: 'Semanal', align: 'center' },
  { key: 'total', label: 'Total H.', align: 'center' },
  { key: 'credits', label: 'Créditos', align: 'center' }
];

export const DEFAULT_LAYOUT_OPTIONS = {
  emailWidth: '650px',
  outerPaddingY: 40,
  outerPaddingX: 10
};

export const BLOCK_DEFAULT_SPACING = {
  header:         { paddingTop: 0,  paddingRight: 0,  paddingBottom: 0,  paddingLeft: 0 },
  subheader:      { paddingTop: 0,  paddingRight: 0,  paddingBottom: 0,  paddingLeft: 0 },
  intro:          { paddingTop: 40, paddingRight: 40, paddingBottom: 25, paddingLeft: 40 },
  alert:          { paddingTop: 0,  paddingRight: 40, paddingBottom: 25, paddingLeft: 40, cardPadding: 15 },
  generalInfo:    { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40, cardPadding: 16 },
  targetAudience: { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40 },
  about:          { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40 },
  admission:      { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40, cardPadding: 15 },
  curriculum:     { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40 },
  tuition:        { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40, cardPadding: 20 },
  bannerImage:    { paddingTop: 0,  paddingRight: 0,  paddingBottom: 0,  paddingLeft: 0 },
  cta:            { paddingTop: 30, paddingRight: 40, paddingBottom: 30, paddingLeft: 40 },
  closing:        { paddingTop: 40, paddingRight: 40, paddingBottom: 20, paddingLeft: 40 },
  signature:      { paddingTop: 0,  paddingRight: 0,  paddingBottom: 0,  paddingLeft: 0 },
  footer:         { paddingTop: 25, paddingRight: 40, paddingBottom: 40, paddingLeft: 40 },
  singleButton:   { paddingTop: 10, paddingRight: 40, paddingBottom: 25, paddingLeft: 40 },
  infoBox:        { paddingTop: 0,  paddingRight: 40, paddingBottom: 30, paddingLeft: 40, cardPadding: 15 },
  customBox:      { paddingTop: 0,  paddingRight: 40, paddingBottom: 25, paddingLeft: 40, cardPadding: 16 }
};

export const SUBBOX_SUPPORTED_BLOCKS = ['generalInfo', 'alert', 'tuition', 'infoBox', 'admission', 'customBox'];

function getPaddingNum(val, fallback) {
  if (val === undefined || val === null || val === '') return fallback;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function getBlockPaddingCss(blockType, data = {}) {
  const def = BLOCK_DEFAULT_SPACING[blockType] || { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 };
  const top = getPaddingNum(data.paddingTop, def.paddingTop);
  const right = getPaddingNum(data.paddingRight, def.paddingRight);
  const bottom = getPaddingNum(data.paddingBottom, def.paddingBottom);
  const left = getPaddingNum(data.paddingLeft, def.paddingLeft);
  return `${top}px ${right}px ${bottom}px ${left}px`;
}

function getCardPaddingCss(blockType, data = {}, horizontalExtra = 0) {
  const def = BLOCK_DEFAULT_SPACING[blockType] || {};
  const pad = getPaddingNum(data.cardPadding, def.cardPadding ?? 16);
  if (horizontalExtra && (data.cardPadding === undefined || data.cardPadding === null || data.cardPadding === '')) {
    return `${pad}px ${pad + horizontalExtra}px`;
  }
  return `${pad}px`;
}

function renderSubBoxes(subBoxes, targetFilter = null) {
  if (!Array.isArray(subBoxes) || subBoxes.length === 0) return '';
  const items = targetFilter
    ? subBoxes.filter(sb => (sb.target || 'card3') === targetFilter)
    : subBoxes;
  if (items.length === 0) return '';

  const fontStack = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  return items.map(sb => {
    const hasTitle = !!(sb.title && String(sb.title).trim());
    const hasContent = !!(sb.content && String(sb.content).trim());

    // Estilo: Línea de aclaración (span / texto simple sin color ni borde)
    if (sb.style === 'span') {
      const titleSpan = hasTitle
        ? `<span style="font-weight: 600; color: #475569; font-family: ${fontStack};">${sb.title}${hasContent ? ' ' : ''}</span>`
        : '';
      const contentSpan = hasContent
        ? `<span style="color: #64748b; font-family: ${fontStack};">${sb.content}</span>`
        : '';
      return `
        <div style="margin-top: 8px; font-size: 12px; line-height: 1.5; color: #64748b; font-family: ${fontStack};">
          ${titleSpan}${contentSpan}
        </div>
      `;
    }

    // Estilo: Sub-caja sin color (neutra, sin color de acento)
    if (sb.style === 'neutral') {
      const neutralTitleHtml = hasTitle
        ? `<div style="font-size: 11px; font-weight: 700; color: #334155; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: ${hasContent ? '4px' : '0'}; font-family: ${fontStack};">${sb.title}</div>`
        : '';
      const neutralContentHtml = hasContent
        ? `<div style="font-size: 13px; color: #475569; line-height: 1.5; font-family: ${fontStack};">${sb.content}</div>`
        : '';
      return `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px; border: 1px solid #e2e8f0; border-radius: 4px; border-collapse: separate;">
          <tr>
            <td style="padding: 10px 14px; font-family: ${fontStack};">
              ${neutralTitleHtml}
              ${neutralContentHtml}
            </td>
          </tr>
        </table>
      `;
    }

    const accentHex = sb.accentColor || '#6a3189';
    const palette = getCustomAlertPalette(accentHex) || {
      bgColor: '#f5f7fb',
      borderColor: '#6a3189',
      textColor: '#6a3189',
      bodyColor: '#475569'
    };

    const titleHtml = hasTitle
      ? `<div style="font-size: 11px; font-weight: 700; color: ${palette.textColor}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: ${hasContent ? '4px' : '0'}; font-family: ${fontStack};">${sb.title}</div>`
      : '';

    const contentHtml = hasContent
      ? `<div style="font-size: 13px; color: #475569; line-height: 1.5; font-family: ${fontStack};">${sb.content}</div>`
      : '';

    if (sb.style === 'boxed') {
      return `
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px; background-color: ${palette.bgColor}; border: 1px solid ${palette.borderColor}; border-left: 4px solid ${palette.borderColor}; border-radius: 4px; border-collapse: separate;">
          <tr>
            <td style="padding: 10px 14px; font-family: ${fontStack};">
              ${titleHtml}
              ${contentHtml}
            </td>
          </tr>
        </table>
      `;
    }

    // Estilo por defecto: borde izquierdo destacado (limpio y elegante)
    return `
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 12px; border-collapse: separate;">
        <tr>
          <td style="border-left: 3px solid ${palette.borderColor}; padding: 2px 0 2px 12px; font-family: ${fontStack};">
            ${titleHtml}
            ${contentHtml}
          </td>
        </tr>
      </table>
    `;
  }).join('');
}

export function getGeneralInfoBullets(data = {}) {
  if (Array.isArray(data.card3Bullets)) {
    return data.card3Bullets;
  }
  return [data.card3Bullet1, data.card3Bullet2, data.card3Bullet3].filter(
    b => b !== undefined && b !== null && String(b).trim() !== ''
  );
}

export function renderBaseHeader(emailTitle, layoutOptions = {}) {
  const widthCss = (layoutOptions && layoutOptions.emailWidth) ? String(layoutOptions.emailWidth).trim() : DEFAULT_LAYOUT_OPTIONS.emailWidth;
  const widthAttr = widthCss.endsWith('%') ? widthCss : String(parseInt(widthCss, 10) || 650);
  const outerY = getPaddingNum(layoutOptions?.outerPaddingY, DEFAULT_LAYOUT_OPTIONS.outerPaddingY);
  const outerX = getPaddingNum(layoutOptions?.outerPaddingX, DEFAULT_LAYOUT_OPTIONS.outerPaddingX);

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${emailTitle || 'Template UNSAM'}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f0f4fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f0f4fa; width: 100%; margin: 0; padding: ${outerY}px 0;">
    <tr>
      <td align="center" style="padding: 0 ${outerX}px;">
        <table width="${widthAttr}" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; width: ${widthCss}; max-width: 100%; border-radius: 8px; border: 1px solid #c6d5ed; border-collapse: separate; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);">`;
}

export const BASE_LAYOUT = {
  header: renderBaseHeader('{{emailTitle}}', DEFAULT_LAYOUT_OPTIONS),
  footer: `        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
};

export const BLOCK_TEMPLATES = {
  header: {
    name: "Banner Principal",
    schema: {
      headerImageUrl: { type: "text", label: "URL de la Imagen" },
      headerImageAlt: { type: "text", label: "Texto Alternativo (Alt)" }
    },
    render: (data) => `
      <!-- Cabecera (Header con Imagen) -->
      <tr>
        <td style="background-color: #254194; padding: ${getBlockPaddingCss('header', data)}; text-align: center;">
          <img src="${data.headerImageUrl}" alt="${data.headerImageAlt}" width="650" style="display: block; width: 100%; max-width: 100%; height: auto; border: 0;" />
        </td>
      </tr>`
  },

  subheader: {
    name: "Imagen Secundaria",
    schema: {
      subHeaderImageUrl: { type: "text", label: "URL de la Imagen Secundaria" },
      subHeaderImageAlt: { type: "text", label: "Texto Alternativo (Alt)" }
    },
    render: (data) => `
      <!-- Imagen Secundaria Cabecera -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('subheader', data)}; text-align: center; background-color: #ffffff;">
          <img src="${data.subHeaderImageUrl}" alt="${data.subHeaderImageAlt}" width="650" style="display: block; width: 100%; max-width: 100%; height: auto; border: 0;" />
        </td>
      </tr>`
  },

  intro: {
    name: "Saludo e Introducción",
    schema: {
      saludo: { type: "text", label: "Saludo" },
      saludoColor: { type: "color", label: "Color del Saludo" },
      introText: { type: "textarea", label: "Texto de Introducción (HTML permitido)" }
    },
    render: (data) => `
      <!-- Introducción y Saludo -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('intro', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 16px; color: ${data.saludoColor || '#254194'}; font-weight: 600; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.saludo}
          </div>
          <div style="margin-bottom: 0; text-align: justify; color: #475569; font-size: 15px; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.introText}
          </div>
        </td>
      </tr>`
  },

  alert: {
    name: "Alerta de Estado",
    schema: {
      alertType: { type: "select", label: "Tipo de Alerta", options: ["success", "danger", "warning", "info", "custom"] },
      alertColor: { type: "color", label: "Color de Alerta (Paleta EEyN)" },
      alertTitle: { type: "text", label: "Título de la Alerta" },
      alertContent: { type: "textarea", label: "Contenido (HTML permitido)" }
    },
    render: (data) => {
      let bgColor = "#fef2f2";
      let borderColor = "#ef4444";
      let textColor = "#991b1b";
      let bodyColor = "#7f1d1d";

      const customPalette = data.alertColor ? getCustomAlertPalette(data.alertColor) : null;

      if (customPalette) {
        bgColor = customPalette.bgColor;
        borderColor = customPalette.borderColor;
        textColor = customPalette.textColor;
        bodyColor = customPalette.bodyColor;
      } else if (data.alertType === "success") {
        bgColor = "#ecfdf5";
        borderColor = "#10b981";
        textColor = "#047857";
        bodyColor = "#065f46";
      } else if (data.alertType === "warning") {
        bgColor = "#fffbeb";
        borderColor = "#f59e0b";
        textColor = "#b45309";
        bodyColor = "#78350f";
      } else if (data.alertType === "info") {
        bgColor = "#f5f7fb";
        borderColor = "#254194";
        textColor = "#254194";
        bodyColor = "#475569";
      }

      return `
      <!-- Alerta de Estado -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('alert', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${bgColor}; border-left: 4px solid ${borderColor}; border-radius: 4px; border-collapse: separate;">
            <tr>
              <td style="padding: ${getCardPaddingCss('alert', data, 5)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-weight: 700; color: ${textColor}; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.alertTitle}
                </div>
                <div style="color: ${bodyColor}; font-size: 14px; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.alertContent}
                </div>
                ${renderSubBoxes(data.subBoxes)}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    }
  },

  generalInfo: {
    name: "Información General y Cursada",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      card1Label: { type: "text", label: "Ficha 1 - Etiqueta" },
      card1Value: { type: "text", label: "Ficha 1 - Valor Principal" },
      card1Text: { type: "textarea", label: "Ficha 1 - Descripción" },
      card2Label: { type: "text", label: "Ficha 2 - Etiqueta" },
      card2Value: { type: "text", label: "Ficha 2 - Valor Principal" },
      card2Text: { type: "textarea", label: "Ficha 2 - Descripción (HTML permitido)" },
      card3Label: { type: "text", label: "Ficha Horarios - Etiqueta" },
      card3Footer: { type: "text", label: "Horario - Aclaración Final" },
      cardLabelColor: { type: "color", label: "Color de Etiquetas" },
      cardValueColor: { type: "color", label: "Color de Valores Principales" }
    },
    render: (data) => {
      const bullets = getGeneralInfoBullets(data).filter(b => b !== undefined && b !== null && String(b).trim() !== '');
      const bulletsHtml = bullets.length > 0 ? `
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${bullets.map(b => `
                  <tr>
                    <td width="5%" valign="top" style="color: ${data.cardValueColor || '#254194'}; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">&bull;</td>
                    <td width="95%" style="font-size: 13px; color: #475569; padding-bottom: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      ${b}
                    </td>
                  </tr>`).join('')}
                </table>` : '';

      const card3LabelHtml = (data.card3Label && String(data.card3Label).trim()) ? `
                <div style="font-size: 11px; font-weight: bold; color: ${data.cardLabelColor || '#974594'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card3Label}
                </div>` : '';

      const card3FooterHtml = (data.card3Footer && String(data.card3Footer).trim()) ? `
                <div style="font-size: 11px; color: #64748b; font-style: italic; margin-top: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card3Footer}
                </div>` : '';

      return `
      <!-- Información General y Cursada -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('generalInfo', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>

          <!-- Ficha de Datos Principales (2 Columnas) -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 15px; border-collapse: separate;">
            <tr>
              <!-- Columna 1 -->
              <td width="48%" valign="top" style="background-color: #f5f7fb; border: 1px solid #c6d5ed; border-radius: 6px; padding: ${getCardPaddingCss('generalInfo', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-size: 11px; font-weight: bold; color: ${data.cardLabelColor || '#974594'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card1Label}
                </div>
                <div style="font-size: 15px; font-weight: bold; color: ${data.cardValueColor || '#254194'}; margin-bottom: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card1Value}
                </div>
                <div style="font-size: 13px; color: #475569; line-height: 1.4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card1Text}
                </div>
                ${renderSubBoxes(data.subBoxes, 'card1')}
              </td>

              <!-- Espaciador -->
              <td width="4%">&nbsp;</td>

              <!-- Columna 2 -->
              <td width="48%" valign="top" style="background-color: #f5f7fb; border: 1px solid #c6d5ed; border-radius: 6px; padding: ${getCardPaddingCss('generalInfo', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-size: 11px; font-weight: bold; color: ${data.cardLabelColor || '#974594'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card2Label}
                </div>
                <div style="font-size: 15px; font-weight: bold; color: ${data.cardValueColor || '#254194'}; margin-bottom: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card2Value}
                </div>
                <div style="font-size: 13px; color: #475569; line-height: 1.4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.card2Text}
                </div>
                ${renderSubBoxes(data.subBoxes, 'card2')}
              </td>
            </tr>
          </table>

          <!-- Ficha de Horarios Detallados -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate;">
            <tr>
              <td style="background-color: #f5f7fb; border: 1px solid #c6d5ed; border-radius: 6px; padding: ${getCardPaddingCss('generalInfo', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                ${card3LabelHtml}
                ${bulletsHtml}
                ${renderSubBoxes(data.subBoxes, 'card3')}
                ${card3FooterHtml}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    }
  },

  targetAudience: {
    name: "Perfil del Destinatario (GETEC)",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      introText: { type: "textarea", label: "Texto de Introducción" },
      bulletColor: { type: "color", label: "Color de Viñetas" },
      item1Title: { type: "text", label: "Item 1 - Negrita" },
      item1Text: { type: "textarea", label: "Item 1 - Cuerpo" },
      item2Title: { type: "text", label: "Item 2 - Negrita" },
      item2Text: { type: "textarea", label: "Item 2 - Cuerpo" },
      item3Title: { type: "text", label: "Item 3 - Negrita" },
      item3Text: { type: "textarea", label: "Item 3 - Cuerpo" },
      item4Title: { type: "text", label: "Item 4 - Negrita" },
      item4Text: { type: "textarea", label: "Item 4 - Cuerpo" },
      item5Title: { type: "text", label: "Item 5 - Negrita" },
      item5Text: { type: "textarea", label: "Item 5 - Cuerpo" }
    },
    render: (data) => {
      const items = [
        { title: data.item1Title, text: data.item1Text },
        { title: data.item2Title, text: data.item2Text },
        { title: data.item3Title, text: data.item3Text },
        { title: data.item4Title, text: data.item4Text },
        { title: data.item5Title, text: data.item5Text }
      ].filter(item => item.title || item.text);

      const itemsRows = items.map(item => `
        <tr>
          <td width="20" valign="top" style="color: ${data.bulletColor || '#6a3189'}; font-weight: bold; font-size: 16px; padding: 2px 0;">&bull;</td>
          <td valign="top" style="padding: 2px 0 6px 0;"><strong>${item.title || ''}</strong> ${item.text || ''}</td>
        </tr>
      `).join('');

      return `
      <!-- ¿A quién está dirigido? -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('targetAudience', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>
          <div style="font-size: 14px; color: #475569; text-align: justify; line-height: 1.6; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.introText}
          </div>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate;">
            <tr>
              <td style="font-size: 13.5px; color: #475569; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${itemsRows}
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    }
  },

  about: {
    name: "Sobre la Carrera / Programa",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      descriptionText: { type: "textarea", label: "Descripción (HTML permitido)" }
    },
    render: (data) => `
      <!-- Propósito y Enfoque -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('about', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>
          <div style="font-size: 14px; color: #475569; text-align: justify; line-height: 1.6; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.descriptionText}
          </div>
        </td>
      </tr>`
  },

  admission: {
    name: "Admisión y Requisitos",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      admissionCondition: { type: "textarea", label: "Condición de Admisión (HTML permitido)" },
      requirementsTitle: { type: "text", label: "Título de Lista de Requisitos" },
      doc1: { type: "text", label: "Documento 1" },
      doc2: { type: "text", label: "Documento 2" },
      doc3: { type: "text", label: "Documento 3" },
      doc4: { type: "text", label: "Documento 4" },
      doc5: { type: "text", label: "Documento 5" },
      doc6: { type: "text", label: "Documento 6" },
      doc7: { type: "text", label: "Documento 7" },
      doc8: { type: "text", label: "Documento 8" },
      doc9: { type: "text", label: "Documento 9" },
      doc10: { type: "text", label: "Documento 10" },
      extraInfoTitle: { type: "text", label: "Título Alerta de Títulos Extranjeros" },
      extraInfoText: { type: "textarea", label: "Texto Alerta de Títulos Extranjeros (HTML permitido)" },
      alertBgColor: { type: "color", label: "Color de Fondo de Alerta" },
      alertBorderColor: { type: "color", label: "Color de Borde de Alerta" },
      alertTitleColor: { type: "color", label: "Color del Título de Alerta" }
    },
    render: (data) => {
      const docs = [data.doc1, data.doc2, data.doc3, data.doc4, data.doc5, data.doc6, data.doc7, data.doc8, data.doc9, data.doc10].filter(Boolean);
      const docsRows = docs.map(doc => `
        <tr>
          <td width="24" valign="top" style="color: #10b981; font-weight: bold; font-size: 16px; padding: 3px 0; font-family: Arial, sans-serif;">✓</td>
          <td valign="top" style="padding: 3px 0 6px 0; color: #475569; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${doc}
          </td>
        </tr>
      `).join('');

      return `
      <!-- Requisitos de Admisión y Documentación -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('admission', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>

          <div style="font-size: 14px; color: #475569; margin-bottom: 15px; text-align: justify; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.admissionCondition}
          </div>

          <div style="font-size: 14px; font-weight: bold; color: ${data.titleColor || '#6a3189'}; margin-bottom: 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.requirementsTitle}
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px; border-collapse: separate;">
            <tr>
              <td style="font-size: 14px; color: #475569; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${docsRows}
                </table>
              </td>
            </tr>
          </table>

          <!-- Cuadro Alerta de Títulos Extranjeros -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${data.alertBgColor || '#dfcce3'}; border-left: 4px solid ${data.alertBorderColor || '#974594'}; border-radius: 4px; border-collapse: separate;">
            <tr>
              <td style="padding: ${getCardPaddingCss('admission', data, 5)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-weight: 700; color: ${data.alertTitleColor || '#6a3189'}; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.extraInfoTitle}
                </div>
                <div style="color: #475569; font-size: 13px; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.extraInfoText}
                </div>
                ${renderSubBoxes(data.subBoxes)}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    }
  },

  curriculum: {
    name: "Plan de Estudio y Carga Horaria",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      headerBgColor: { type: "color", label: "Fondo de Encabezado Tabla" },
      groupBgColor: { type: "color", label: "Fondo de Áreas" },
      groupTextColor: { type: "color", label: "Texto de Áreas" },
      totalHoursText: { type: "text", label: "Texto Total Horas" },
      totalHoursValue: { type: "text", label: "Valor Total Horas" },
      totalCreditsValue: { type: "text", label: "Valor Total Créditos" }
    },
    // We will store the structure of areas in data.areas and columns in data.columns, editable in detail
    render: (data) => {
      const cols = (Array.isArray(data.columns) && data.columns.length > 0)
        ? data.columns
        : DEFAULT_CURRICULUM_COLUMNS;
      const colCount = cols.length;
      const fontStack = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

      // Calcular anchos equilibrados según la cantidad de columnas activas
      const getColWidth = (idx) => {
        if (colCount === 1) return '100%';
        const otherWidth = Math.floor(Math.min(22, 62 / (colCount - 1)));
        if (idx === 0) return `${100 - otherWidth * (colCount - 1)}%`;
        return `${otherWidth}%`;
      };

      const renderSummaryRow = ({ label, totalVal, creditsVal, rowStyle, labelStyle, valueStyle }) => {
        const hasLabel = !!(label && String(label).trim());
        const hasTotalVal = !!(totalVal && String(totalVal).trim());
        const hasCreditsVal = !!(creditsVal && String(creditsVal).trim());
        if (!hasLabel && !hasTotalVal && !hasCreditsVal) return '';

        const totalColIdx = cols.findIndex(c => c.key === 'total');
        const creditsColIdx = cols.findIndex(c => c.key === 'credits');
        const valueIndices = [totalColIdx, creditsColIdx].filter(i => i !== -1);

        // Si existen columnas de Total H. y/o Créditos, alinear valores debajo de ellas
        if (valueIndices.length > 0) {
          const firstValIdx = Math.min(...valueIndices);
          const getValForCol = (col) => {
            if (col.key === 'total') return totalVal || '';
            if (col.key === 'credits') return creditsVal || '';
            return '&nbsp;';
          };

          if (firstValIdx > 0) {
            const trailingCells = cols.slice(firstValIdx).map(col => `
              <td align="center" style="${valueStyle}">
                ${getValForCol(col)}
              </td>
            `).join('');

            return `
              <tr style="${rowStyle}">
                <td colspan="${firstValIdx}" align="right" style="${labelStyle}">
                  ${label || ''}
                </td>
                ${trailingCells}
              </tr>
            `;
          }

          // Caso borde: la columna total/credits quedó en el índice 0
          const allCells = cols.map((col, idx) => {
            const val = getValForCol(col);
            const content = idx === 0 && hasLabel ? `${label} ${val}`.trim() : val;
            return `<td align="center" style="${valueStyle}">${content || '&nbsp;'}</td>`;
          }).join('');
          return `<tr style="${rowStyle}">${allCells}</tr>`;
        }

        // Si se eliminaron tanto Total H. como Créditos
        const combined = [totalVal, creditsVal].filter(v => v && String(v).trim()).join(' / ');
        if (colCount === 1) {
          const singleText = [label, combined].filter(Boolean).join(' ');
          return `
            <tr style="${rowStyle}">
              <td align="right" style="${valueStyle}">
                ${singleText}
              </td>
            </tr>
          `;
        }
        if (combined) {
          return `
            <tr style="${rowStyle}">
              <td colspan="${colCount - 1}" align="right" style="${labelStyle}">
                ${label || ''}
              </td>
              <td align="center" style="${valueStyle}">
                ${combined}
              </td>
            </tr>
          `;
        }
        return `
          <tr style="${rowStyle}">
            <td colspan="${colCount}" align="right" style="${labelStyle}">
              ${label || ''}
            </td>
          </tr>
        `;
      };

      const headersHtml = cols.map((col, idx) => {
        const alignAttr = idx === 0 && col.align !== 'center' && col.align !== 'right' ? '' : `align="${col.align || 'center'}"`;
        return `
          <td ${alignAttr} style="padding: 8px 10px; font-weight: bold; border-bottom: 1.5px solid #974594; width: ${getColWidth(idx)}; font-family: ${fontStack};">
            ${col.label || ''}
          </td>
        `;
      }).join('');

      const areasRows = (data.areas || []).map(area => {
        const subjectsHtml = (area.subjects || []).map((sub, index) => {
          const cellsHtml = cols.map((col, idx) => {
            const alignAttr = idx === 0 && col.align !== 'center' && col.align !== 'right' ? '' : `align="${col.align || 'center'}"`;
            return `
              <td ${alignAttr} style="padding: 7px 10px; border-bottom: 1px solid #c6d5ed; font-family: ${fontStack};">
                ${sub[col.key] !== undefined && sub[col.key] !== null ? sub[col.key] : ''}
              </td>
            `;
          }).join('');

          return `
            <tr style="font-size: 12px; color: #334155; ${index % 2 === 1 ? 'background-color: #f5f7fb;' : ''}">
              ${cellsHtml}
            </tr>
          `;
        }).join('');

        const areaSubtotalHtml = renderSummaryRow({
          label: area.totalLabel,
          totalVal: area.totalHours,
          creditsVal: area.totalCredits,
          rowStyle: `font-size: 11px; font-weight: bold; color: ${data.groupTextColor || '#575ea7'}; background-color: #f5f7fb;`,
          labelStyle: `padding: 6px 10px; border-bottom: 1px solid ${data.groupBgColor || '#96a8d5'}; font-family: ${fontStack};`,
          valueStyle: `padding: 6px 10px; border-bottom: 1px solid ${data.groupBgColor || '#96a8d5'}; font-weight: bold; color: ${data.groupTextColor || '#254194'}; font-family: ${fontStack};`
        });

        return `
          <!-- GRUPO: ${area.name} -->
          <tr style="background-color: ${data.groupBgColor || '#c6d5ed'}; color: ${data.groupTextColor || '#254194'}; font-weight: bold; font-size: 11px;">
            <td colspan="${colCount}" style="padding: 8px 10px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid ${data.groupBgColor || '#96a8d5'}; border-top: 1px solid ${data.groupBgColor || '#96a8d5'}; font-family: ${fontStack};">
              ${area.name}
            </td>
          </tr>
          ${subjectsHtml}
          ${areaSubtotalHtml}
        `;
      }).join('');

      const grandTotalHtml = renderSummaryRow({
        label: data.totalHoursText,
        totalVal: data.totalHoursValue,
        creditsVal: data.totalCreditsValue,
        rowStyle: `background-color: ${data.headerBgColor || '#254194'}; color: #ffffff; font-weight: bold; font-size: 13px;`,
        labelStyle: `padding: 10px; font-family: ${fontStack};`,
        valueStyle: `padding: 10px; font-weight: bold; font-family: ${fontStack};`
      });

      return `
      <!-- Plan de Estudios y Carga Horaria -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('curriculum', data)}; font-family: ${fontStack};">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 15px; font-family: ${fontStack};">
            ${data.sectionTitle}
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid ${data.groupBgColor || '#96a8d5'}; border-radius: 4px; overflow: hidden; border-collapse: collapse; font-family: ${fontStack};">
            <!-- Encabezados Tabla -->
            <tr style="background-color: ${data.headerBgColor || '#254194'}; color: #ffffff; font-weight: bold; font-size: 12px;">
              ${headersHtml}
            </tr>
            
            ${areasRows}

            <!-- RESUMEN TOTAL -->
            ${grandTotalHtml}
          </table>
        </td>
      </tr>`;
    }
  },

  tuition: {
    name: "Aranceles y Medios de Pago",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color de Título de Sección" },
      residentTitle: { type: "text", label: "Residentes - Título" },
      residentCuotas: { type: "text", label: "Residentes - Cuotas" },
      residentMonto: { type: "text", label: "Residentes - Monto" },
      residentObs: { type: "text", label: "Residentes - Observación" },
      nonResidentTitle: { type: "text", label: "Extranjeros - Título" },
      nonResidentCuotas: { type: "text", label: "Extranjeros - Cuotas" },
      nonResidentMonto: { type: "text", label: "Extranjeros - Monto" },
      nonResidentObs: { type: "text", label: "Extranjeros - Observación" },
      cardLabelColor: { type: "color", label: "Color de Etiquetas" },
      cardValueColor: { type: "color", label: "Color de Cuotas" },
      montoColor: { type: "color", label: "Color del Monto" },
      discountText: { type: "textarea", label: "Beneficios y Descuentos (HTML permitido)" },
      paymentText: { type: "textarea", label: "Medios de Pago (HTML permitido)" }
    },
    render: (data) => `
      <!-- Aranceles y Medios de Pago -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('tuition', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 18px; color: ${data.titleColor || '#6a3189'}; font-weight: 700; border-bottom: 2px solid #c6d5ed; padding-bottom: 8px; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>

          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f7fb; border: 1px solid #c6d5ed; border-radius: 6px; overflow: hidden; border-collapse: separate;">
            <tr>
              <td style="padding: ${getCardPaddingCss('tuition', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <!-- Columna Residentes -->
                    <td width="48%" valign="top" style="border-right: 1px solid #c6d5ed; padding-right: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      <div style="font-size: 11px; font-weight: bold; color: ${data.cardLabelColor || '#575ea7'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.residentTitle}
                      </div>
                      <div style="font-size: 15px; font-weight: bold; color: ${data.cardValueColor || '#254194'}; margin-bottom: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.residentCuotas}
                      </div>
                      <div style="font-size: 18px; font-weight: 800; color: ${data.montoColor || '#974594'}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.residentMonto} <span style="font-size: 11px; font-weight: normal; color: ${data.cardLabelColor || '#6674b6'};">c/u</span>
                      </div>
                      <div style="font-size: 11px; color: #94a3b8; font-style: italic; margin-top: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.residentObs}
                      </div>
                    </td>

                    <!-- Columna Extranjeros -->
                    <td width="48%" valign="top" style="padding-left: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      <div style="font-size: 11px; font-weight: bold; color: ${data.cardLabelColor || '#575ea7'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.nonResidentTitle}
                      </div>
                      <div style="font-size: 15px; font-weight: bold; color: ${data.cardValueColor || '#254194'}; margin-bottom: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.nonResidentCuotas}
                      </div>
                      <div style="font-size: 18px; font-weight: 800; color: ${data.montoColor || '#974594'}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.nonResidentMonto} <span style="font-size: 11px; font-weight: normal; color: ${data.cardLabelColor || '#6674b6'};">c/u</span>
                      </div>
                      <div style="font-size: 11px; color: #94a3b8; font-style: italic; margin-top: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.nonResidentObs}
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Divisor Interno -->
                <div style="border-top: 1px solid #c6d5ed; margin: 15px 0;"></div>

                <!-- Información sobre Descuentos y SIRO -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-size: 13px; color: #475569; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      <div style="margin-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.discountText}
                      </div>
                      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.paymentText}
                      </div>
                    </td>
                  </tr>
                </table>
                ${renderSubBoxes(data.subBoxes)}
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  },

  bannerImage: {
    name: "Imagen de Banner / Testimonio",
    schema: {
      bannerImageUrl: { type: "text", label: "URL del Banner" },
      bannerImageAlt: { type: "text", label: "Texto Alternativo (Alt)" }
    },
    render: (data) => `
      <!-- Imagen Intermedia Banner -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('bannerImage', data)}; text-align: center; background-color: #ffffff;">
          <img src="${data.bannerImageUrl}" alt="${data.bannerImageAlt}" width="650" style="display: block; width: 100%; max-width: 100%; height: auto; border: 0;" />
        </td>
      </tr>`
  },

  cta: {
    name: "Llamados a la Acción (CTA)",
    schema: {
      sectionTitle: { type: "text", label: "Título de Sección" },
      titleColor: { type: "color", label: "Color del Título de Sección" },
      charlaLabel: { type: "text", label: "Charla - Etiqueta" },
      charlaUrl: { type: "text", label: "Charla - URL del Formulario" },
      charlaBtnText: { type: "text", label: "Charla - Texto del Botón" },
      charlaBtnBgColor: { type: "color", label: "Color del Botón de Charla" },
      whatsappLabel: { type: "text", label: "WhatsApp - Etiqueta" },
      whatsappUrl: { type: "text", label: "WhatsApp - URL" },
      whatsappBtnText: { type: "text", label: "WhatsApp - Texto del Botón" },
      videoLabel: { type: "textarea", label: "Grabación - Descripción (HTML permitido)" },
      videoUrl: { type: "text", label: "Grabación - URL del Video" },
      videoBtnText: { type: "text", label: "Grabación - Texto del Link" },
      videoTitleColor: { type: "color", label: "Color de Enlace de Video" }
    },
    render: (data) => `
      <!-- Enlaces de Interés y WhatsApp (Llamados a la Acción) -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('cta', data)}; text-align: center; background-color: #f5f7fb; border-top: 1px solid #c6d5ed; border-bottom: 1px solid #c6d5ed; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 16px; font-weight: bold; color: ${data.titleColor || '#6a3189'}; margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.sectionTitle}
          </div>

          <!-- Botones en 2 Columnas -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate;">
            <tr>
              <!-- Columna Charla Informativa -->
              <td width="48%" align="center" valign="top" style="padding: 5px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-size: 13px; color: #475569; margin-bottom: 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.charlaLabel}
                </div>
                <!-- Botón Charla -->
                <table border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; width: 100%;">
                  <tr>
                    <td align="center" style="background-color: ${data.charlaBtnBgColor || '#254194'}; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      <a href="${data.charlaUrl}" target="_blank" style="display: block; color: #ffffff; background-color: ${data.charlaBtnBgColor || '#254194'}; border: solid 1px ${data.charlaBtnBgColor || '#254194'}; border-radius: 4px; padding: 10px 15px; text-decoration: none; font-size: 13px; font-weight: bold; letter-spacing: 0.5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.charlaBtnText}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>

              <!-- Espaciador -->
              <td width="4%">&nbsp;</td>

              <!-- Columna WhatsApp -->
              <td width="48%" align="center" valign="top" style="padding: 5px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-size: 13px; color: #475569; margin-bottom: 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.whatsappLabel}
                </div>
                <!-- Botón WhatsApp -->
                <table border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; width: 100%;">
                  <tr>
                    <td align="center" style="background-color: #25d366; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                      <a href="${data.whatsappUrl}" target="_blank" style="display: block; color: #ffffff; background-color: #25d366; border: solid 1px #25d366; border-radius: 4px; padding: 10px 15px; text-decoration: none; font-size: 13px; font-weight: bold; letter-spacing: 0.5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                        ${data.whatsappBtnText}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>

          <!-- Última Charla Informativa Link -->
          <div style="margin-top: 25px; font-size: 13px; color: #475569; line-height: 1.5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.videoLabel}<br>
            <a href="${data.videoUrl}" target="_blank" style="color: ${data.videoTitleColor || '#6a3189'}; font-weight: bold; text-decoration: underline; display: inline-block; margin-top: 6px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
              ${data.videoBtnText}
            </a>
          </div>
        </td>
      </tr>`
  },

  closing: {
    name: "Cierre y Despedida",
    schema: {
      closingText: { type: "textarea", label: "Texto de Cierre (HTML permitido)" }
    },
    render: (data) => `
      <!-- Cierre y Firma -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('closing', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <div style="font-size: 14px; color: #475569; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            ${data.closingText}
          </div>
        </td>
      </tr>`
  },

  signature: {
    name: "Imagen de Firma",
    schema: {
      signatureImageUrl: { type: "text", label: "URL de la Imagen de Firma" },
      signatureImageAlt: { type: "text", label: "Texto Alternativo (Alt)" }
    },
    render: (data) => `
      <!-- Bloque de Firma Imagen -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('signature', data)}; text-align: center; background-color: #ffffff;">
          <img src="${data.signatureImageUrl}" alt="${data.signatureImageAlt}" width="650" style="display: block; width: 100%; max-width: 100%; height: auto; border: 0;" />
        </td>
      </tr>`
  },

  footer: {
    name: "Pie de Página e Info Legal",
    schema: {
      linkedinUrl: { type: "text", label: "URL LinkedIn" },
      instagramUrl: { type: "text", label: "URL Instagram" },
      twitterUrl: { type: "text", label: "URL Twitter/X" },
      webUrl: { type: "text", label: "URL Web UNSAM" },
      copyright: { type: "text", label: "Copyright y Datos Legales" }
    },
    render: (data) => `
      <!-- Pie de Página (Redes y Legal) -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('footer', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate;">
            <tr>
              <td align="center" style="font-size: 12px; color: #94a3b8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <div style="font-weight: 600; color: #64748b; margin-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  Seguinos en nuestras redes
                </div>
                <div style="margin-bottom: 15px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  <a href="${data.linkedinUrl}" target="_blank" style="color: #254194; text-decoration: none; font-weight: bold; margin: 0 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">LinkedIn</a>
                  |
                  <a href="${data.instagramUrl}" target="_blank" style="color: #e1306c; text-decoration: none; font-weight: bold; margin: 0 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Instagram</a>
                  |
                  <a href="${data.twitterUrl}" target="_blank" style="color: #254194; text-decoration: none; font-weight: bold; margin: 0 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Twitter/X</a>
                  |
                  <a href="${data.webUrl}" target="_blank" style="color: #254194; text-decoration: none; font-weight: bold; margin: 0 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Web UNSAM</a>
                </div>
                <div style="font-size: 11px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.copyright}
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  },

  singleButton: {
    name: "Botón de Llamado a la Acción",
    schema: {
      btnText: { type: "text", label: "Texto del Botón" },
      btnUrl: { type: "text", label: "Enlace (URL)" },
      btnBgColor: { type: "color", label: "Color de Fondo del Botón" }
    },
    render: (data) => `
      <!-- Botón de Acceso CTA -->
      <tr>
        <td align="center" style="padding: ${getBlockPaddingCss('singleButton', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <table border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; width: 100%; max-width: 400px;">
            <tr>
              <td align="center" style="background-color: ${data.btnBgColor || '#254194'}; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                <a href="${data.btnUrl}" target="_blank" style="display: block; color: #ffffff; background-color: ${data.btnBgColor || '#254194'}; border: solid 1px ${data.btnBgColor || '#254194'}; border-radius: 4px; padding: 12px 20px; text-decoration: none; font-size: 14px; font-weight: bold; letter-spacing: 0.5px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                  ${data.btnText}
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  },

  infoBox: {
    name: "Nota Aclaratoria / Recuadro",
    schema: {
      text: { type: "textarea", label: "Contenido (HTML permitido)" }
    },
    render: (data) => `
      <!-- Cuadro de Aclaración Institucional (footnote) -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('infoBox', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; border-collapse: separate;">
            <tr>
              <td style="padding: ${getCardPaddingCss('infoBox', data)}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12.5px; color: #64748b; line-height: 1.5; text-align: justify;">
                ${data.text}
                ${renderSubBoxes(data.subBoxes)}
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  },

  customBox: {
    name: "Caja Vacía / Libre",
    schema: {
      boxStyle: { type: "select", label: "Estilo de Caja", options: ["soft", "white", "transparent", "custom"] },
      boxColor: { type: "color", label: "Color de la Caja (Paleta EEyN)" },
      title: { type: "text", label: "Título (opcional)" },
      titleColor: { type: "color", label: "Color del Título" },
      content: { type: "textarea", label: "Contenido (HTML permitido)" },
      footerNote: { type: "text", label: "Aclaración / Pie (opcional)" }
    },
    render: (data) => {
      const fontStack = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const customPal = (data.boxStyle === 'custom' || (data.boxColor && /^#[0-9a-f]{6}$/i.test(data.boxColor.trim())))
        ? getCustomAlertPalette(data.boxColor)
        : null;

      let tableStyle = 'background-color: #f5f7fb; border: 1px solid #c6d5ed; border-radius: 6px; border-collapse: separate;';
      if (customPal) {
        tableStyle = `background-color: ${customPal.bgColor}; border: 1px solid ${customPal.borderColor}; border-radius: 6px; border-collapse: separate;`;
      } else if (data.boxStyle === 'white') {
        tableStyle = 'background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; border-collapse: separate;';
      } else if (data.boxStyle === 'transparent') {
        tableStyle = 'background-color: transparent; border: 0; border-collapse: separate;';
      }

      const hasTitle = !!(data.title && String(data.title).trim());
      const hasContent = !!(data.content && String(data.content).trim());
      const bullets = Array.isArray(data.bullets)
        ? data.bullets.filter(b => b !== undefined && b !== null && String(b).trim() !== '')
        : [];
      const subBoxesHtml = renderSubBoxes(data.subBoxes);
      const hasFooter = !!(data.footerNote && String(data.footerNote).trim());

      const isEmpty = !hasTitle && !hasContent && bullets.length === 0 && !subBoxesHtml && !hasFooter;

      const titleHtml = hasTitle ? `
        <div style="font-size: 13px; font-weight: 700; color: ${data.titleColor || (customPal ? customPal.textColor : '#6a3189')}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: ${hasContent || bullets.length > 0 || subBoxesHtml ? '8px' : '0'}; font-family: ${fontStack};">
          ${data.title}
        </div>` : '';

      const contentHtml = hasContent ? `
        <div style="font-size: 13.5px; color: #475569; line-height: 1.6; margin-bottom: ${bullets.length > 0 ? '8px' : '0'}; font-family: ${fontStack};">
          ${data.content}
        </div>` : '';

      const bulletsHtml = bullets.length > 0 ? `
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          ${bullets.map(b => `
          <tr>
            <td width="5%" valign="top" style="color: ${data.titleColor || '#254194'}; font-weight: bold; font-family: ${fontStack};">&bull;</td>
            <td width="95%" style="font-size: 13px; color: #475569; padding-bottom: 6px; font-family: ${fontStack};">${b}</td>
          </tr>`).join('')}
        </table>` : '';

      const footerHtml = hasFooter ? `
        <div style="font-size: 11px; color: #64748b; font-style: italic; margin-top: 8px; font-family: ${fontStack};">
          ${data.footerNote}
        </div>` : '';

      const emptyPlaceholderHtml = isEmpty
        ? `<div style="font-size: 12px; color: #94a3b8; font-style: italic; font-family: ${fontStack};">&nbsp;</div>`
        : '';

      return `
      <!-- Caja Vacía / Libre -->
      <tr>
        <td style="padding: ${getBlockPaddingCss('customBox', data)}; font-family: ${fontStack};">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="${tableStyle}">
            <tr>
              <td style="padding: ${getCardPaddingCss('customBox', data)}; font-family: ${fontStack};">
                ${titleHtml}
                ${contentHtml}
                ${bulletsHtml}
                ${subBoxesHtml}
                ${footerHtml}
                ${emptyPlaceholderHtml}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    }
  },

  lineBreak: {
    name: "Salto",
    schema: {
      height: { type: "text", label: "Altura del espacio (ej: 20px)" }
    },
    render: (data) => {
      let height = (data.height || '20').toString().trim();
      if (!height.endsWith('px') && !height.endsWith('%')) {
        height = height + 'px';
      }
      return `
        <!-- Salto -->
        <tr>
          <td style="font-size: 1px; line-height: ${height}; height: ${height};">&nbsp;</td>
        </tr>`;
    }
  }
};

export const DEFAULT_TEMPLATES = {
  finanzas_abiertas: {
    name: "Maestría en Finanzas - Inscripciones Abiertas",
    emailTitle: "Maestría en Finanzas - UNSAM (Inscripciones Abiertas)",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Maestría en Finanzas - UNSAM"
        }
      },
      {
        type: "subheader",
        data: {
          subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1772817421/Sin_t%C3%ADtulo_7_u9qfqt.png",
          subHeaderImageAlt: "Detalle Cabecera"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a:",
          introText: `Nos complace saber que la <strong><a href="https://www.unsam.edu.ar/escuelas/eeyn/697/economia/finanzas" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;">Maestría en Finanzas</a></strong> despertó un interés para continuar con tu formación académica. A continuación te compartimos toda la información necesaria para que puedas efectuar tu postulación.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Inscripciones Abiertas",
          alertContent: `El período de postulación a la Maestría en Finanzas se encuentra abierto desde el <strong>26 de octubre hasta el 11 de diciembre</strong>. Para efectuar tu postulación, deberás enviar la documentación obligatoria detallada a continuación, en su conjunto y en formato PDF, respondiendo a esta casilla de correo.`
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "2 Años - Híbrida",
          card1Text: "La cursada se desarrolla bajo modalidad híbrida, con un 55% de carga horaria presencial y un 45% virtual.",
          card2Label: "Sede de Cursada",
          card2Value: "Edificio Volta (UNSAM)",
          card2Text: `<a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Piso 2, Av. Presidente Roque Sáenz Peña 832, CABA. Ubicación céntrica y de fácil acceso.</a>`,
          card3Label: "Esquema Horario",
          card3Bullet1: "<strong>Modalidad Virtual:</strong> Martes y Jueves de 18:00 a 21:00 Hs.",
          card3Bullet2: "<strong>Modalidad Presencial (Intensivo mensual):</strong> Una sola vez al mes. Se cursa el 3er Viernes del mes de 9:00 a 18:00 Hs y el 3er Sábado del mes de 10:00 a 13:00 Hs.",
          card3Footer: "* Los horarios y el cronograma definitivo están sujetos a modificaciones."
        }
      },
      {
        type: "about",
        data: {
          sectionTitle: "Sobre la Carrera",
          descriptionText: `La Maestría en Finanzas pretende colaborar en la ponderación de las finanzas como herramienta indispensable y necesaria para el proceso de desarrollo económico del país, y ser referente en la formación de profesionales de las finanzas vinculadas al desarrollo y la producción, valiéndose de las características, los antecedentes y la estrecha vinculación de la institución con actores del sector privado y público. En ese sentido, busca contribuir a la formación de profesionales que permitan lograr una mayor vinculación entre las instituciones del sector financiero (bancos, sociedades de bolsa, aseguradoras) y las necesidades de financiamiento de los distintos sectores de la economía real (industria, sector agropecuario, comercio, pymes).`
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Admisión y Documentación",
          admissionCondition: "Podrán postularse graduados/as de carreras universitarias de grado con planes de estudio de no menos de 4 años de duración y 2600 horas reloj. Las excepciones a este requisito serán evaluadas de forma individual por el Comité Académico y la Secretaria de Posgrados.",
          requirementsTitle: "Lista de Documentación a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción</strong> con código QR visible. No se admitirán capturas de pantalla de la misma. El trámite se inicia en el portal <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> escaneado legible (frente y dorso).",
          doc4: "<strong>Partida de Nacimiento</strong> legible. (Es valida la partida digital)",
          doc5: "<strong>Título de grado</strong> legalizado de 4 años de duración o superior (frente y dorso).",
          doc6: "<strong>Certificado analítico de grado</strong> sellado y firmado (frente y dorso).",
          doc7: "<strong>Acreditación de inglés:</strong> constancia de capacidad de lectura y comprensión de textos en inglés. De no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lecto comprensión en dicho idioma",
          doc8: "<strong>Dos cartas de recomendación</strong> debidamente firmadas. Pueden ser del ambito academico y/o profesional.",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y el certificado analítico deberán contar con la firma de la autoridad educativa del país de origen certificada por el Consulado de la República Argentina correspondiente y legalizada por el Ministerio de Relaciones Exteriores de la Nación. <br>
Quedarán exceptuados de dicha legalización los documentos emitidos en países adheridos al Convenio de La Haya, en cuyo caso deberá presentarse la <strong>Apostilla de La Haya</strong> correspondiente.</strong>.<br><br>En caso de que los documentos originales se encuentren redactados en idioma extranjero, deberá presentar una traducción de cada uno de ellos realizada por Traductor/a Público/a de Registro, y legalizada en el Colegio de Traductores Públicos (Av. Callao 289, Capital Federal).<br>`
        }
      },
      {
        type: "curriculum",
        data: {
          sectionTitle: "Plan de Estudio y Carga Horaria",
          totalHoursText: "CARGA HORARIA TOTAL DE CURSADA:",
          totalHoursValue: "540 hs",
          totalCreditsValue: "32,40",
          areas: [
            {
              name: "Área Formativa: Mercado de Capitales",
              totalLabel: "Total Área Mercado de Capitales:",
              totalHours: "108 hs",
              totalCredits: "6,75",
              subjects: [
                { name: "Instrumentos de Renta Fija y Renta Variable", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" },
                { name: "Tópicos de Macrofinanzas", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" },
                { name: "Derivados Financieros", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" }
              ]
            },
            {
              name: "Área Formativa: Finanzas Corporativas",
              totalLabel: "Total Área Finanzas Corporativas:",
              totalHours: "108 hs",
              totalCredits: "6,75",
              subjects: [
                { name: "Fundamentos del Análisis Financiero", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" },
                { name: "Valuación de empresas", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" },
                { name: "Finanzas y Management Corporativo", duration: "Cuatrimestral", weekly: "2 hs", total: "36 hs", credits: "2,25" }
              ]
            },
            {
              name: "Área Formativa: Formación Complementaria",
              totalLabel: "Total Formación Complementaria:",
              totalHours: "180 hs",
              totalCredits: "10,80",
              subjects: [
                { name: "Optativa 1", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" },
                { name: "Optativa 2", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" },
                { name: "Optativa 3", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" },
                { name: "Optativa 4", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" },
                { name: "Optativa 5", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" },
                { name: "Optativa 6", duration: "Cuatrimestral", weekly: "2 hs", total: "30 hs", credits: "1.8" }
              ]
            },
            {
              name: "Área Formativa: Práctica Profesional",
              totalLabel: "Total Área Práctica Profesional:",
              totalHours: "144 hs",
              totalCredits: "8,10",
              subjects: [
                { name: "Taller de Práctica Profesional", duration: "Anual", weekly: "2 hs", total: "72 hs", credits: "4,50" },
                { name: "Taller de Trabajo Final I", duration: "Cuatrimestral", weekly: "3 hs", total: "36 hs", credits: "1,80" },
                { name: "Taller de Trabajo Final II", duration: "Cuatrimestral", weekly: "3 hs", total: "36 hs", credits: "1,80" }
              ]
            }
          ]
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$500.000",
          residentObs: "* Arancel vigente sujeto a modificación.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "400 USD",
          nonResidentObs: "* Arancel vigente sujeto a modificación.",
          discountText: "<strong>Beneficio Comunidad UNSAM:</strong> Se otorga un <strong>50% de descuento</strong> sobre las cuotas mensuales para miembros activos de la comunidad universitaria (egresados/as, docentes y nodocentes de UNSAM). Asimismo, se encuentran vigentes beneficios arancelarios establecidos mediante convenios específicos suscriptos con la Cámara Argentina de Turismo, la Comisión Nacional de Valores y para afiliados/as de ATE Capital.",
          paymentText: "<strong>Medios de Pago:</strong> Las opciones de pago se procesan a través del sistema <strong>SIRO</strong> (incluyendo cobros mediante código QR y diversas billeteras virtuales)."
        }
      },
      {
        type: "bannerImage",
        data: {
          bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781018644/mariela_b6smiw.png",
          bannerImageAlt: "Testimonio"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por mensajería:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "¿Querés ver de qué se trata? Te compartimos la grabación de nuestra última Charla Informativa del <strong>19/02/2026</strong>:",
          videoUrl: "https://universidadnaciona-my.sharepoint.com/:v:/g/personal/posgrado_eeyn_unsam_edu_ar/IQAxBant6sp2SLahckw5szB7Ad2ZWINbjH0J6daxCg9ZVps?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHAiOiJWZWIiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=sq3QvM",
          videoBtnText: "Ver Grabación de la Charla Informativa →"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición para resolver cualquier duda que tengas sobre la cursada o sobre el proceso de postulación.<br> <br>¡Te esperamos! <br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  finanzas_cerradas: {
    name: "Maestría en Finanzas - Inscripciones Cerradas",
    emailTitle: "Maestría en Finanzas - UNSAM",
    blocks: [] // will be loaded dynamically by copying finanzas_abiertas and modifying the alert
  },

  especializacion_getec_abierta: {
    name: "Especialización en GETEC - Inscripciones Abiertas",
    emailTitle: "Especialización en Gestión de la Tecnología y la Innovación - UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Especialización en GETEC - UNSAM"
        }
      },
      {
        type: "subheader",
        data: {
          subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781030429/esp-getec_mbp6ox.jpg",
          subHeaderImageAlt: "Detalle Cabecera GETEC"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a,",
          introText: `Es un gusto saludarte. A continuación, te compartimos toda la información necesaria para que puedas efectuar tu postulación a la <a href="https://www.unsam.edu.ar/escuelas/eeyn/696/economia/gestion-tecnologia-innovacion" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Especialización en Gestión de la Tecnología y la Innovación</strong></a> de la UNSAM. Consideramos esta información crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>El principal objetivo de la Especialización es contribuir a la formación de nuevos actores dinamizadores de la innovación tecnológica y el desarrollo económico y social, tanto en sus aspectos estratégico-empresariales, como en los de diseño de nuevas políticas e instituciones públicas.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas <strong>del 03/02/2026 al 14/03/2026</strong>. Para efectuar tu postulación, deberás enviar la documentación solicitada, en su conjunto y en formato PDF, respondiendo a esta casilla de correo electrónico."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "3 Cuatrimestres",
          card1Text: "La duración total es de <strong>3 cuatrimestres</strong>. Modalidad de cursada quincenal combinando encuentros presenciales y virtuales.",
          card2Label: "Sede de Cursada",
          card2Value: "Edificio Volta (UNSAM)",
          card2Text: `<a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Piso 2, Av. Presidente Roque Sáenz Peña 832, CABA. Ubicación céntrica y de fácil acceso.</a>`,
          card3Label: "Esquema Horario",
          card3Bullet1: "Clases sincrónicas virtuales y presenciales cada 15 días.",
          card3Bullet2: "<strong>Días de cursada:</strong> Viernes de 18:00 a 21:30 Hs y Sábados de 9:00 a 13:30 Hs.",
          card3Footer: "* Cronograma y distribución horaria sujetos a modificaciones."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "¿A quién está dirigido?",
          introText: "El posgrado está especialmente orientado y diseñado para potenciar las competencias de los siguientes perfiles profesionales:",
          item1Title: "Ámbitos Empresarial y PyMEs:",
          item1Text: "Gerentes de desarrollo, gerentes de proyectos, emprendedores, empresarios, representantes de cámaras empresariales y profesionales del sector PyME.",
          item2Title: "Sector Gubernamental:",
          item2Text: "Funcionarios nacionales, provinciales y municipales a cargo del diseño y la ejecución de políticas orientadas al desarrollo productivo y la innovación, o a cargo de unidades de vinculación tecnológica (UVT).",
          item3Title: "Ecosistema Tecnológico:",
          item3Text: "Gerentes y promotores de parques y polos tecnológicos o industriales, así como de incubadoras de empresas.",
          item4Title: "Investigación y Desarrollo:",
          item4Text: "Tecnólogos e investigadores ligados con áreas de gestión en Investigación y Desarrollo (I+D) que busquen vincularse con el entramado socio-productivo.",
          item5Title: "Graduados Universitarios:",
          item5Text: "Egresados de Licenciaturas en Administración, Comercio Internacional, Contador Público, Información Ambiental, Sistemas de Información y otras afines, así como de Ingenierías (Agronómica, Industrial, en Alimentos, entre otras)."
        }
      },
      {
        type: "about",
        data: {
          sectionTitle: "Sobre la Especialización",
          descriptionText: "La Especialización en Gestión de la Tecnología y la Innovación de la UNSAM ofrece una formación sistemática para profesionales que busquen diseñar e implementar estrategias tecnológicas a nivel empresarial, institucional o gubernamental. Con una visión interdisciplinaria, se analizan los desafíos locales y globales de la innovación en la era del conocimiento."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Admisión y Documentación",
          admissionCondition: "Podrán inscribirse egresados/as de carreras universitarias de grado de 4 años de duración como mínimo en áreas de ciencias sociales, económicas, ingenierías u otras disciplinas cuyos roles profesionales exijan gestión tecnológica. También aplicable a egresados de carreras terciarias de 4 años mínimos (sujeto a evaluación).",
          requirementsTitle: "Lista de Documentación Obligatoria a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción</strong> impresa con el código QR visible. No se admitirán capturas de pantalla de la misma. El trámite se inicia en el portal <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> escaneado en alta definición (frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años de duración o superior (frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> detallado (frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> completa (frente y dorso).",
          doc7: "<strong>Acreditación de inglés:</strong> Acreditar capacidad para leer y comprender textos editados en idioma inglés (o en su defecto, una carta declaratoria de lecto comprensión firmada).",
          doc8: "<strong>Dos cartas de recomendación</strong> académicas y/o profesionales.",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y certificado analítico deben contar con las firmas legalizadas de la autoridad educativa del país emisor, visadas por el Consulado respectivo de la República Argentina o validadas con la <strong>Apostilla de La Haya</strong>.<br><br>Si la documentación original estuviese en un idioma distinto al español, deberá adjuntar la traducción pública correspondiente efectuada por un/a traductor/a público/a de registro, legalizada por el Colegio de Traductores Públicos (Av. Callao 289, CABA).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "15 Cuotas Mensuales",
          residentMonto: "$300.000",
          residentObs: "* Materias externas: $300.000 c/u.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "15 Cuotas Mensuales",
          nonResidentMonto: "240 USD",
          nonResidentObs: "* Materias externas: 240 USD c/u.",
          discountText: "<strong>Beneficio Comunidad UNSAM:</strong> Se otorga un <strong>50% de descuento</strong> sobre las cuotas mensuales para egresados, docentes y personal no docente de la Universidad Nacional de San Martín.",
          paymentText: "<strong>Aclaraciones:</strong> Los precios están sujetos a modificación. Las opciones de pago son las provistas mediante el sistema SIRO para la Escuela de Economía y Negocios."
        }
      },
      {
        type: "bannerImage",
        data: {
          bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781030608/Merediz_thqg1p.png",
          bannerImageAlt: "Testimonio GETEC"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la grabación de nuestra última Charla Informativa del <strong>25/02/2026</strong>:",
          videoUrl: "https://example.com/grabacion-charla-gti",
          videoBtnText: "Ver Grabación de la Charla Informativa →"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://www.linkedin.com/school/unsam/",
          instagramUrl: "https://www.instagram.com/unsamoficial/",
          twitterUrl: "https://twitter.com/unsamoficial",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  especializacion_getec_cerrada: {
    name: "Especialización en GETEC - Inscripciones Cerradas",
    emailTitle: "Especialización en Gestión de la Tecnología y la Innovación - UNSAM",
    blocks: [] // will be loaded dynamically by copying getec_abierta and modifying the alert
  },

  maestria_getec_abierta: {
    name: "Maestría en GETEC - Inscripciones Abiertas",
    emailTitle: "Maestría en Diseño y Gestión de la Tecnología y la Innovación - UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Maestría en Diseño y Gestión de la Tecnología y la Innovación - UNSAM"
        }
      },
      {
        type: "subheader",
        data: {
          subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781825599/unnamed_a7g1ca.jpg",
          subHeaderImageAlt: "Detalle Cabecera"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a, es un gusto saludarte.",
          introText: `A continuación, te compartimos toda la información necesaria para que puedas efectuar tu postulación a la <a href="https://www.unsam.edu.ar/escuelas/eeyn/701/economia/tecnologia-innovacion" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Maestría en Diseño y Gestión de la Tecnología y la Innovación</strong></a> de la UNSAM. Consideramos esta información crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>El principal objetivo de la Maestría es contribuir a la formación de nuevos actores dinamizadores de la innovación tecnológica y el desarrollo económico y social, tanto en sus aspectos estratégico-empresariales, como en los de diseño de nuevas políticas e instituciones públicas.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas <strong>del 03/02/2026 al 07/03/2026</strong>. Para efectuar tu postulación, deberás enviar la documentación solicitada, en su conjunto y en formato PDF, respondiendo a esta casilla de correo electrónico."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "2 Años",
          card1Text: "La duración total es de <strong>2 años</strong>. Modalidad de cursada quincenal combinando encuentros presenciales y virtuales.",
          card2Label: "Sede de Cursada",
          card2Value: "Edificio Volta (UNSAM)",
          card2Text: `<a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Piso 2, Av. Presidente Roque Sáenz Peña 832, CABA. Escuela de Economía y Negocios.</a>`,
          card3Label: "Esquema de Cursada (Cada 15 Días)",
          card3Bullet1: "<strong>Encuentros Presenciales:</strong> 1 Jueves y 1 Viernes por mes, en modalidad intensiva de 9:00 a 18:00 Hs.",
          card3Bullet2: "<strong>Encuentros Virtuales:</strong> 1 Jueves y 1 Viernes por mes, de 18:00 a 21:00 Hs.",
          card3Footer: "* Los horarios pueden sufrir modificaciones según necesidades del programa académico."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "¿A quién está dirigido?",
          introText: "El posgrado está especialmente orientado y diseñado para potenciar las competencias de los siguientes perfiles profesionales:",
          item1Title: "Ámbito Empresarial y PyMEs:",
          item1Text: "Gerentes de desarrollo, gerentes de proyectos, emprendedores, empresarios, representantes de cámaras empresariales y profesionales del sector PyME.",
          item2Title: "Sector Gubernamental:",
          item2Text: "Funcionarios nacionales, provinciales y municipales a cargo del diseño y la ejecución de políticas orientadas al desarrollo productivo and la innovación, o a cargo de unidades de vinculación tecnológica (UVT).",
          item3Title: "Ecosistema Tecnológico:",
          item3Text: "Gerentes y promotores de parques y polos tecnológicos o industriales, así como de incubadoras de empresas.",
          item4Title: "Investigación y Desarrollo:",
          item4Text: "Tecnólogos e investigadores ligados con áreas de gestión en Investigación y Desarrollo (I+D) que busquen vincularse con el entramado socio-productivo.",
          item5Title: "Graduados Universitarios:",
          item5Text: "Egresados de Licenciaturas en Administración, Comercio Internacional, Contador Público, Información Ambiental, Sistemas de Información y otras afines, así como de Ingenierías (Agronómica, Industrial, en Alimentos, entre otras)."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Admisión y Documentación",
          admissionCondition: `<strong>Condiciones de Admisión:</strong> Podrán inscribirse en la Maestría en Diseño y Gestión de la Tecnología y la Innovación:
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px; border-collapse: separate;">
  <tr>
    <td width="20" valign="top" style="color: #6a3189; font-weight: bold; padding: 2px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">a)</td>
    <td valign="top" style="padding: 2px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Egresadas y egresados de carreras universitarias de grado de 4 años de duración como mínimo, en ciencia política, sociología, economía, arquitectura, relaciones internacionales, trabajo social, ingenierías, comunicación social, antropología, historia, psicología, administración de empresas, comercialización, contador público, derecho, administración pública, arte.</td>
  </tr>
  <tr>
    <td width="20" valign="top" style="color: #6a3189; font-weight: bold; padding: 2px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">b)</td>
    <td valign="top" style="padding: 2px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Egresadas y egresados de carreras de grado de otras disciplinas no mencionadas anterior punto que en su desempeño profesional requieran herramientas de gestión vinculadas a los objetivos de la Maestría. Estos casos serán evaluados por el Comité Académico.</td>
  </tr>
  <tr>
    <td width="20" valign="top" style="color: #6a3189; font-weight: bold; padding: 2px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">c)</td>
    <td valign="top" style="padding: 2px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Postulantes que posean título oficial de carreras de nivel superior no universitario de cuatro (4) años de duración como mínimo.</td>
  </tr>
  <tr>
    <td width="20" valign="top" style="color: #6a3189; font-weight: bold; padding: 2px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">d)</td>
    <td valign="top" style="padding: 2px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Podrán efectuar la postulación a la Maestría las/los graduadas/os de carreras cuya duración no sea inferior a 4 años y 2600 horas. Las excepciones sobre esta cuestión serán evaluadas por el Comité Académico, quien determinará si la/el postulante reúne las condiciones necesarias para ser admitido/a a la carrera e indicará las actividades formativas que eventualmente en cada caso tengan que realizar cada uno de los/las postulantes.</td>
  </tr>
  <tr>
    <td width="20" valign="top" style="color: #6a3189; font-weight: bold; padding: 2px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">e)</td>
    <td valign="top" style="padding: 2px 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">Las solicitudes de postulantes que se encuentren en las condiciones de excepción previstas, podrán ser admisibles, siempre que demuestren poseer preparación y experiencia laboral acorde con los estudios de posgrado que se proponen iniciar, así como aptitudes y conocimientos suficientes para cursarlos satisfactoriamente.</td>
  </tr>
</table>`,
          requirementsTitle: "Lista de Documentación Obligatoria a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción</strong> impresa con el código QR visible. No se admitirán capturas de pantalla de la misma. El trámite se inicia en el portal <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> escaneado en alta definición (frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años de duración o superior (frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> detallado (frente y dorso).",
          doc6: "<strong>Acreditación de inglés:</strong> Acreditar capacidad para leer y comprender textos editados en idioma inglés (en caso de no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lecto comprensión en dicho idioma).",
          doc7: "<strong>Dos cartas de recomendación:</strong> Las mismas pueden ser del ámbito académico y/o profesional.",
          doc8: "",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y certificado analítico deben contar con las firmas legalizadas de la autoridad educativa del país emisor, visadas por el Consulado respectivo de la República Argentina o validadas con la <strong>Apostilla de La Haya</strong>.<br><br>Si la documentación original estuviese en un idioma distinto al español, deberá adjuntar la traducción pública correspondiente efectuada por un/a traductor/a público/a de registro, legalizada por el Colegio de Traductores Públicos (Av. Callao 289, CABA).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$350.000",
          residentObs: "* Materias externas: $350.000 c/u.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "280 USD",
          nonResidentObs: "* Materias externas: 220 USD c/u.",
          discountText: "<strong>Beneficio Comunidad UNSAM:</strong> Se otorga un <strong>50% de descuento</strong> sobre las cuotas mensuales para egresados, docentes y personal no docente de la Universidad Nacional de San Martín.",
          paymentText: "<strong>Aclaraciones:</strong> Los precios están sujetos a modificación. Las opciones de pago son las provistas mediante el sistema SIRO para la Escuela de Economía y Negocios."
        }
      },
      {
        type: "bannerImage",
        data: {
          bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781030608/Merediz_thqg1p.png",
          bannerImageAlt: "Testimonio GETEC"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la grabación de nuestra última Charla Informativa del <strong>25/02/2026</strong>:",
          videoUrl: "https://example.com/grabacion-charla-gti",
          videoBtnText: "Ver Grabación de la Charla Informativa →"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://www.linkedin.com/school/unsam/",
          instagramUrl: "https://www.instagram.com/unsamoficial/",
          twitterUrl: "https://twitter.com/unsamoficial",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  maestria_getec_cerrada: {
    name: "Maestría en GETEC - Inscripciones Cerradas",
    emailTitle: "Maestría en Diseño y Gestión de la Tecnología y la Innovación - UNSAM",
    blocks: [] // will be loaded dynamically by copying getec_abierta and modifying the alert
  },

  doctorado_ciencias_economicas_abierta: {
    name: "Doctorado en Ciencias Económicas - Inscripciones Abiertas",
    emailTitle: "Doctorado en Ciencias Económicas - UNSAM (Inscripciones Abiertas)",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Doctorado en Ciencias Económicas - UNSAM"
        }
      },
      {
        type: "subheader",
        data: {
          subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781894252/Encabezado_Doc._Cs._Eco_-_Editado_b9biqd.jpg",
          subHeaderImageAlt: "Detalle Cabecera"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a,",
          introText: `Nos complace saber que el <a href="https://www.unsam.edu.ar/escuelas/eeyn/695/economia/doctorado-ciencias-economicas" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Doctorado en Ciencias Económicas</strong></a> de la UNSAM ha despertado tu interés para continuar tu formación académica. A continuación, te compartimos toda la información necesaria para que puedas efectuar tu postulación. Consideramos esta información crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>El Doctorado en Ciencias Económicas busca impulsar el progreso de las mismas en la Argentina y en la región, formando investigadores con la habilidad para conceptualizar, diseñar e implementar investigación de calidad.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas <strong>del 03/02/2026 al 07/03/2026</strong>. Para efectuar tu postulación, deberás enviar la documentación solicitada, en su conjunto y en formato PDF, respondiendo a esta casilla de correo electrónico."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "4 Años",
          card1Text: "La duración total es de <strong>4 años</strong>. Modalidad de cursada presencial con parte de la carga virtual.",
          card2Label: "Sede de Cursada",
          card2Value: "Edificio Volta (UNSAM)",
          card2Text: `<a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Piso 2, Av. Presidente Roque Sáenz Peña 832, CABA. Escuela de Economía y Negocios.</a>`,
          card3Label: "Esquema de Cursada Semanal",
          card3Bullet1: "<strong>Días de dictado:</strong> Generalmente los Lunes, Miércoles o Jueves.",
          card3Bullet2: "<strong>Horario de cursada:</strong> De 18:00 a 21:00 Hs.",
          card3Footer: "* Los días y horarios pueden sufrir modificaciones según necesidades del programa académico."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "¿A quién está destinado?",
          introText: "El Doctorado está destinado a estudiantes que cuenten con título de grado en disciplinas afines y busquen una formación avanzada en investigación.",
          item1Title: "Campos Profesionales Admitidos:",
          item1Text: "Economía, Contador Público, Administración, Turismo, Ingeniería, Relaciones Internacionales, Ciencia Política, Administración Pública o Sociología.",
          item2Title: "Requisitos de Carga Horaria de Grado:",
          item2Text: "Las carreras universitarias de procedencia deben contar con un mínimo de <strong>4 años de duración y 2600 horas reloj</strong>."
        }
      },
      {
        type: "about",
        data: {
          sectionTitle: "Proceso de Admisión",
          descriptionText: `El ingreso al Doctorado consta de un proceso estructurado en etapas:
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 10px;">
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">1.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Preinscripción y Envío:</strong> Cada interesada/o debe enviar la totalidad de la documentación solicitada (ver lista más abajo) a esta casilla de correo electrónico en formato PDF.</td>
  </tr>
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">2.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Evaluación del Comité:</strong> Una vez cerrado el período de postulaciones, el Comité Académico evalúa las presentaciones y realiza una <strong>entrevista personal</strong> con el/la postulante junto con el/la Director/a del Doctorado.</td>
  </tr>
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">3.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Admisión e Inscripción:</strong> Se comunican formalmente las admisiones a los seleccionados. Junto con la carta de admisión, se enviará el instructivo para inscribirse a las materias correspondientes y el procedimiento para abonar la primera cuota.</td>
  </tr>
</table>`
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Documentación Requerida",
          admissionCondition: "A los fines de efectuar tu postulación, deberás adjuntar en un mismo correo la siguiente documentación obligatoria en formato PDF:",
          requirementsTitle: "",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción</strong> impresa con el código QR correspondiente. No se admitirán capturas de pantalla. El trámite se inicia en el portal <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> escaneado en alta definición (frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años de duración o superior y mínimo 2600 horas (frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> completo (frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> completa (frente y dorso).",
          doc7: "<strong>Acreditación de inglés:</strong> Acreditar capacidad para leer y comprender textos editados en idioma inglés. En caso de no contar con un certificado de idiomas, se puede adjuntar una carta redactada por el/la postulante donde declare y asiente dicha capacidad de lecto-comprensión.",
          doc8: "<strong>Dos cartas de recomendación:</strong> Se tomarán como válidas aquellas provenientes tanto del ámbito académico como del profesional.",
          doc9: "<strong>Carta de motivación:</strong> Documento (máximo dos carillas) en el que se fundamenten los motivos por los cuales te interesa realizar el Doctorado en Ciencias Económicas.",
          doc10: "<strong>Plan de trabajo preliminar:</strong> Documento de no más de 5 páginas que incluya: título, justificación breve del problema de investigación (antecedentes), planteo de la pregunta u objetivos de investigación, metodología propuesta y cronograma de actividades preliminares.",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y el certificado analítico deben contar con las firmas legalizadas de la autoridad educativa del país emisor, visadas por el Consulado respectivo de la República Argentina o validadas con la <strong>Apostilla de La Haya</strong>.<br><br>Si la documentación original estuviese en un idioma distinto al español, deberá adjuntar la traducción pública correspondiente efectuada por un/a traductor/a público/a de registro, legalizada por el Colegio de Traductores Públicos (Av. Callao 289, CABA).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$250.000",
          residentObs: "Y posteriormente, hasta la finalización de la tesis, cuotas de <strong>$125.000</strong>.<br>* Materias para externos: $250.000 c/u.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "220 USD",
          nonResidentObs: "Y posteriormente, hasta la finalización de la tesis, cuotas de <strong>110 USD</strong>.<br>* Materias para externos: 220 USD c/u.",
          discountText: "<strong>Beneficio Comunidad UNSAM:</strong> Se otorga un <strong>50% de descuento</strong> sobre las cuotas mensuales para egresados, docentes y personal no docente de la Universidad Nacional de San Martín.",
          paymentText: "<strong>Aclaraciones:</strong> Los precios están expresados a modo de referencia y sujetos a modificación. Las opciones de pago son las provistas mediante el sistema SIRO para la Escuela de Economía y Negocios."
        }
      },
      {
        type: "bannerImage",
        data: {
          bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781894252/kulfas_zxfdeq.png",
          bannerImageAlt: "Testimonio Doctorado"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la grabación de nuestra última Charla Informativa del <strong>31/10/2025</strong>:",
          videoUrl: "https://universidadnaciona-my.sharepoint.com/:v:/g/personal/posgrado_eeyn_unsam_edu_ar/EcV9Hn72cuxBooIxrm4PDy0BA__ZW3xWstV9B6uhjQx-JQ?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHAQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=rMTYS2",
          videoBtnText: "Ver Grabación de la Charla Informativa →"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://www.linkedin.com/school/unsam/",
          instagramUrl: "https://www.instagram.com/unsamoficial/",
          twitterUrl: "https://twitter.com/unsamoficial",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  doctorado_ciencias_economicas_cerrada: {
    name: "Doctorado en Ciencias Económicas - Inscripciones Cerradas",
    emailTitle: "Doctorado en Ciencias Económicas - UNSAM",
    blocks: [] // will be loaded dynamically by copying doctorado_ciencias_economicas_abierta and modifying the alert
  },

  doctorado_economia_innovacion_abierta: {
    name: "Doctorado en Economía de la Innovación - Inscripciones Abiertas",
    emailTitle: "Doctorado en Economía de la Innovación - UNSAM (Inscripciones Abiertas)",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Doctorado en Economía de la Innovación - UNSAM"
        }
      },
      {
        type: "subheader",
        data: {
          subHeaderImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781901986/Encabezado_Doc._Eco._Innov_-_Editado_migugq.jpg",
          subHeaderImageAlt: "Detalle Cabecera"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a,",
          introText: `En respuesta a tu consulta, te informamos que el <a href="https://unsam.edu.ar/escuelas/eeyn/670/economia/doctorado-economia-innovacion" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Doctorado en Economía de la Innovación</strong></a> de la UNSAM ha despertado tu interés para continuar tu formación académica. A continuación, te compartimos toda la información necesaria para que puedas efectuar tu postulación. Consideramos esta información crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>El Doctorado en Economía de la Innovación está especialmente orientado a formar investigadores capaces de aportar al análisis y diseño de políticas de ciencia, tecnología y sustentabilidad.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas <strong>del 03/02/2026 al 07/03/2026</strong>. Para efectuar tu postulación, deberás enviar la documentación solicitada, en su conjunto y en formato PDF, respondiendo a esta casilla de correo electrónico."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "4 Años",
          card1Text: "La duración total es de <strong>4 años</strong>. Modalidad de cursada presencial, intensiva y virtual.",
          card2Label: "Sedes de Cursada",
          card2Value: "Volta / Campus Miguelete",
          card2Text: `Se cursa conjuntamente en el <strong><a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Edificio Volta</a></strong> (Diagonal Norte 832, Piso 2, CABA) y en el <strong>Campus Miguelete</strong> (25 de Mayo y Francia, San Martín).`,
          card3Label: "Cronograma y Requisitos de Avance",
          card3Bullet1: "<strong>Asignaturas:</strong> Se estipula cursar entre 2 y 3 materias por cuatrimestre, completando las áreas teóricas, de investigación y complementarias en un máximo de 2 años.",
          card3Bullet2: "<strong>Horarios generales:</strong> Miércoles, Jueves y Viernes de 16:00 a 20:00 Hs. Adicionalmente, se podría cursar algún sábado de 9:00 a 13:00 Hs.",
          card3Bullet3: "<strong>Taller de Tesis:</strong> Es requisito indispensable haber aprobado el Taller de Proyecto de Tesis y registrar un avance mínimo del 40% en la escritura de la misma.",
          card3Footer: "* Los días de cursada específicos se definen en función de cada asignatura y están sujetos a modificaciones."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "¿A quién está destinado?",
          introText: "El Doctorado en Economía de la Innovación busca atraer a graduadas y graduados universitarios orientados a la investigación del cambio tecnológico y el desarrollo.",
          item1Title: "Campos Profesionales Admitidos:",
          item1Text: "Graduadas/os en ciencias económicas, sociales o ambientales que demuestren afinidad con las temáticas de ciencia, tecnología e innovación.",
          item2Title: "Requisitos de Carga Horaria de Grado:",
          item2Text: "Las carreras universitarias de procedencia deben acreditar un mínimo de <strong>4 años de duración y 2600 horas reloj</strong>."
        }
      },
      {
        type: "about",
        data: {
          sectionTitle: "Proceso de Admisión",
          descriptionText: `El ingreso al Doctorado consta de un proceso estructurado en etapas:
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 10px;">
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">1.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Preinscripción y Envío:</strong> Cada interesada/o debe enviar la totalidad de la documentación solicitada (ver lista más abajo) a esta casilla de correo electrónico en formato PDF.</td>
  </tr>
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">2.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Evaluación del Comité:</strong> Una vez cerrado el período de postulaciones, el Comité Académico evalúa las presentaciones y realiza una <strong>entrevista personal</strong> con el/la postulante junto con las autoridades del Doctorado.</td>
  </tr>
  <tr>
    <td width="5%" valign="top" style="color: #254194; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">3.</td>
    <td width="95%" style="font-size: 13.5px; color: #475569; padding-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: justify;"><strong>Admisión e Inscripción:</strong> Se comunican formalmente las admisiones a los seleccionados. Junto con la carta de admisión, se enviará el instructivo para inscribirse a las materias correspondientes y el procedimiento para abonar la primera cuota.</td>
  </tr>
</table>`
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Documentación Requerida",
          admissionCondition: "A los fines de efectuar tu postulación, deberás adjuntar en un mismo correo la siguiente documentación obligatoria en formato PDF:",
          requirementsTitle: "",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción</strong> impresa con el código QR correspondiente. No se admitirán capturas de pantalla. El trámite se inicia en el portal <a href=\"https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso\" target=\"_blank\" style=\"color: #254194; font-weight: bold; text-decoration: underline;\">SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> escaneado en alta definición (frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años de duración o superior y mínimo 2600 horas (frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> completo (frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> completa (frente y dorso).",
          doc7: "<strong>Acreditación de inglés:</strong> Acreditar capacidad para leer y comprender textos editados en idioma inglés. En caso de no contar con un certificado de idiomas, se puede adjuntar una carta redactada por el/la postulante donde declare y asiente dicha capacidad de lecto-comprensión.",
          doc8: "<strong>Dos cartas de recomendación:</strong> Se tomarán como válidas aquellas provenientes tanto del ámbito académico como del profesional.",
          doc9: "<strong>Carta de motivación:</strong> Documento (máximo dos carillas) en el que se fundamenten los motivos por los cuales te interesa realizar el Doctorado en Economía de la Innovación.",
          doc10: "<strong>Plan de trabajo preliminar:</strong> Documento de no más de 5 páginas que incluya: título, justificación breve del problema de investigación (antecedentes), planteo de la pregunta u objetivos de investigación, metodología propuesta y cronograma de actividades preliminares.",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y el certificado analítico deben contar con las firmas legalizadas de la autoridad educativa del país emisor, visadas por el Consulado respectivo de la República Argentina o validadas con la <strong>Apostilla de La Haya</strong>.<br><br>Si la documentación original estuviese en un idioma distinto al español, deberá adjuntar la traducción pública correspondiente efectuada por un/a traductor/a público/a de registro, legalizada por el Colegio de Traductores Públicos (Av. Callao 289, CABA).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$250.000",
          residentObs: "Y posteriormente, hasta la finalización de la tesis, cuotas de <strong>$125.000</strong>.<br>* Materias para externos: $250.000 c/u.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "220 USD",
          nonResidentObs: "Y posteriormente, hasta la finalización de la tesis, cuotas de <strong>110 USD</strong>.<br>* Materias para externos: 220 USD c/u.",
          discountText: "<strong>Beneficio Comunidad UNSAM:</strong> Se otorga un <strong>50% de descuento</strong> sobre las cuotas mensuales para egresados, docentes y personal no docente de la Universidad Nacional de San Martín.",
          paymentText: "<strong>Aclaraciones:</strong> Los precios están expresados a modo de referencia y sujetos a modificación. Las opciones de pago son las provistas mediante el sistema SIRO para la Escuela de Economía y Negocios."
        }
      },
      {
        type: "bannerImage",
        data: {
          bannerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1781901987/arza_znbbf2.png",
          bannerImageAlt: "Testimonio Doctorado"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la grabación de nuestra última Charla Informativa del <strong>31/10/2025</strong>:",
          videoUrl: "https://universidadnaciona-my.sharepoint.com/:v:/g/personal/posgrado_eeyn_unsam_edu_ar/IQCNHWZbXlRRTYbRWSKAax_BAcSGpu-Vg1mMaNwY6dElZSg?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHAQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=E0QmHC",
          videoBtnText: "Ver Grabación de la Charla Informativa &rarr;"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://www.linkedin.com/school/unsam/",
          instagramUrl: "https://www.instagram.com/unsamoficial/",
          twitterUrl: "https://twitter.com/unsamoficial",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  doctorado_economia_innovacion_cerrada: {
    name: "Doctorado en Economía de la Innovación - Inscripciones Cerradas",
    emailTitle: "Doctorado en Economía de la Innovación - UNSAM",
    blocks: [] // will be loaded dynamically by copying doctorado_economia_innovacion_abierta and modifying the alert
  },

  invitacion_charla_informativa: {
    name: "Invitación a Charla Informativa",
    emailTitle: "Invitación a Charla Informativa - UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1733852426/head-tall_ki4s6p.png",
          headerImageAlt: "Charla Informativa - UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a,",
          introText: `Te recordamos que hoy a las <strong>11:00 Hs</strong> se realizará una nueva charla informativa virtual correspondiente al: <a href="https://eeyn.unsam.edu.ar/" target="_blank" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Doctorado en Economía de la Innovación</strong></a> de la Escuela de Economía y Negocios.<br><br>Le compartimos a continuación el enlace para poder ingresar a la reunión:`
        }
      },
      {
        type: "singleButton",
        data: {
          btnText: "ACCEDER A LA CHARLA VIRTUAL",
          btnUrl: "https://example.com/enlace-charla-virtual",
          btnBgColor: "#254194"
        }
      },
      {
        type: "alert",
        data: {
          alertType: "warning",
          alertTitle: "IMPORTANTE",
          alertContent: "La reunión <strong>no cuenta con sala de espera</strong>, por lo que le pedimos aguardar unos minutos con paciencia; todos los participantes serán admitidos una vez que la charla comience."
        }
      },
      {
        type: "infoBox",
        data: {
          text: "<strong>Nota aclaratoria:</strong> La participación en las charlas informativas de posgrado de la Escuela de Economía y Negocios no es válida ni computable para el cumplimiento del módulo “Habitar la Universidad”."
        }
      },
      {
        type: "closing",
        data: {
          closingText: `<div style="font-size: 14px; color: #475569; margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-weight: bold; text-align: center;">
            ¡Esperamos contar con su presencia!
          </div>`
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  maestria_turismo_abierta: {
    name: "Maestría en Economía y Desarrollo del Turismo - Inscripciones Abiertas",
    emailTitle: "Maestría en Economía y Desarrollo del Turismo - EEyN UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Maestría en Economía y Desarrollo del Turismo - EEyN UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimada/o,",
          introText: `Nos complace saber que nuestra <a href="https://www.unsam.edu.ar/escuelas/eeyn/699/economia/desarrollo-turismo" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Maestría en Economía y Desarrollo del Turismo</strong></a> logró despertar un interés para continuar con tu formación académica.<br><br>A continuación te compartimos toda la información necesaria para que puedas efectuar tu postulación, consideramos esta crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>La Maestría en Economía y Desarrollo del Turismo está dirigida a profesionales interesados en adquirir nuevos conocimientos que le permitan obtener una visión estratégica del fenómeno turístico, sustentado en criterios académicos de excelencia y calidad. De este modo, los egresados serán capaces de investigar, planificar, prever, evaluar y gestionar acciones y proyectos que impulsen el desarrollo turístico sustentable. Esto les facilitará desempeñarse con responsabilidad y eficacia en organismos públicos, empresas del sector, organizaciones no gubernamentales, e incluso, de forma independiente.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas en <strong>octubre de 2026</strong>. Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "2 Años",
          card1Text: "La duración de la Maestría en Economía y Desarrollo del Turismo es de <strong>2 años</strong>. La modalidad de cursada es <strong>a distancia, con clases sincrónicas</strong>.",
          card2Label: "Modalidad de Cursada",
          card2Value: "A Distancia",
          card2Text: "Clases sincrónicas a distancia a través del Campus Virtual de la UNSAM.",
          card3Label: "Esquema Horario de Cursada",
          card3Bullet1: "<strong>Jueves y Viernes:</strong> De 18:00 a 21:00 hs.",
          card3Bullet2: "<strong>Sábados:</strong> De 9:00 a 13:00 hs.",
          card3Footer: "* Modalidad a distancia con clases sincrónicas."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "Condiciones de Admisión",
          introText: "La Maestría está dirigida a profesionales con formación disciplinar de grado en: turismo, geografía, sociología, economía, administración de empresas como así también a profesionales de otras carreras del ámbito de las ciencias sociales y humanas, que deseen desarrollar una mirada estratégica para el desarrollo del turismo sustentable y la generación de empleo en las comunidades.",
          item1Title: "Requisitos de Grado:",
          item1Text: "Podrán ingresar a la Maestría los/las graduados/as de carreras cuya duración no sea inferior a 4 años y 2600 horas.",
          item2Title: "Evaluación de Excepciones:",
          item2Text: "Las excepciones sobre esta cuestión serán evaluadas por el Comité Académico, quien determinará si el/la postulante reúne las condiciones necesarias para ser admitido/a a la carrera e indicará las actividades formativas que eventualmente en cada caso tengan que realizar cada uno de los/las postulantes.",
          item3Title: "Experiencia Laboral y Preparación:",
          item3Text: "Las solicitudes de postulantes que se encuentren en las condiciones de excepción previstas, podrán ser admisibles, siempre que demuestren poseer preparación y experiencia laboral acorde con los estudios de posgrado que se proponen iniciar, así como aptitudes y conocimientos suficientes para cursarlos satisfactoriamente."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Documentación Obligatoria",
          admissionCondition: "Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo:",
          requirementsTitle: "Lista de Documentación a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, que incluya una foto digital.",
          doc2: "<strong>Ficha de preinscripción</strong> con el QR correspondiente. No se tomarán como válidas capturas de pantalla. Acceso en <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> (Frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años o más (Frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> (Frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> (Frente y dorso).",
          doc7: "<strong>Acreditar capacidad para leer y comprender textos editados en idioma inglés</strong> (en caso de no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lecto comprensión en dicho idioma).",
          doc8: "<strong>Dos cartas de recomendación</strong> (Pueden ser del ámbito académico y/o profesional).",
          extraInfoTitle: "En caso de título emitido por entidad extranjera:",
          extraInfoText: `1. El diploma de grado y el certificado analítico, con la firma de la autoridad educacional del país de origen certificada en el consulado respectivo de la República Argentina y validada en el Ministerio de Relaciones Exteriores de la Nación. Quedarán exceptuados aquellos países que hayan suscripto al Convenio de La Haya, en cuyo caso deberán presentar la apostilla correspondiente.<br><br>2. En caso de que los documentos originales se encuentren redactados en idioma extranjero, deberá presentar una traducción de cada uno de ellos realizada por Traductor/a Público/a de Registro, y legalizada en el Colegio de Traductores Públicos (Av. Callao 289, Capital Federal).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$350.000.-",
          residentObs: "* Cuotas mensuales consecutivas.",
          nonResidentTitle: "Extranjeras/os No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "280 USD",
          nonResidentObs: "* Cuotas mensuales consecutivas.",
          discountText: "Existe un <strong>50% de descuento</strong> para miembros de la Comunidad UNSAM (egresados, docentes y no docentes de nuestra universidad).",
          paymentText: "<strong>Aclaración:</strong> Los precios están sujetos a modificación."
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "Charlas Informativas y Consultas",
          charlaLabel: "Para notificarte de la próxima charla informativa deberás inscribirte:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp / Consultas:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la información de nuestra Maestría y Especialización en Economía y Desarrollo del Turismo:",
          videoUrl: "https://eeyn.unsam.edu.ar/",
          videoBtnText: "+Info"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Síguenos en nuestras redes"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  maestria_turismo_cerrada: {
    name: "Maestría en Economía y Desarrollo del Turismo - Inscripciones Cerradas",
    emailTitle: "Maestría en Economía y Desarrollo del Turismo - EEyN UNSAM",
    blocks: [] // will be loaded dynamically by copying turismo_abierta and modifying the alert
  },

  especializacion_turismo_abierta: {
    name: "Especialización en Economía y Desarrollo del Turismo - Inscripciones Abiertas",
    emailTitle: "Especialización en Economía y Desarrollo del Turismo - EEyN UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Especialización en Economía y Desarrollo del Turismo - EEyN UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a, es un gusto saludarte.",
          introText: `Nos complace saber que nuestra <a href="https://www.unsam.edu.ar/escuelas/eeyn/700/economia/desarrollo-turismo" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Especialización en Economía y Desarrollo del Turismo</strong></a> logró despertar un interés para continuar con tu formación académica.<br><br>A continuación te compartimos toda la información necesaria para que puedas efectuar tu postulación, consideramos esta crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>La Especialización en Economía y Desarrollo del Turismo busca formar profesionales capaces de comprender un fenómeno social de contenido económico que requiere de un tratamiento multidisciplinario. Este programa entiende a la actividad turística con una visión global, apoyándose en la cultura y la naturaleza como insumos para el diseño de productos que propicien el desarrollo y promuevan la gestión local y regional de las áreas y destinos turísticos integrando a las comunidades asentadas en dichas áreas.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones estarán habilitadas del <strong>26/10/2026 al 11/12/2026</strong>. Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "3 Cuatrimestres",
          card1Text: "La duración de la Especialización en Economía y Desarrollo del Turismo es de <strong>3 cuatrimestres</strong>. La modalidad de cursada es <strong>a distancia, con clases sincrónicas</strong>.",
          card2Label: "Modalidad de Cursada",
          card2Value: "A Distancia",
          card2Text: "Clases sincrónicas a distancia a través del Campus Virtual de la UNSAM.",
          card3Label: "Esquema Horario de Cursada",
          card3Bullet1: "<strong>Jueves y Viernes:</strong> De 18:00 a 21:00 hs.",
          card3Bullet2: "<strong>Sábados:</strong> De 9:00 a 13:00 hs.",
          card3Footer: "* Modalidad a distancia con clases sincrónicas."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "Condiciones de Admisión",
          introText: "Podrán ingresar a la especialización los/las graduados/as de carreras del área de las Ciencias Sociales provenientes de universidades nacionales o privadas, o con títulos extranjeros de carreras equivalentes a las nacionales, cuya duración no sea inferior a cuatro años y 2600 horas.",
          item1Title: "Requisitos de Carga Horaria y Grado:",
          item1Text: "Carreras del área de Ciencias Sociales de 4 años o más y 2600 horas reloj como mínimo.",
          item2Title: "Evaluación de Excepciones:",
          item2Text: "Las excepciones sobre esta cuestión serán evaluadas por el Comité Académico, quien determinará si el/la postulante reúne las condiciones necesarias para ser admitido/a a la carrera e indicará las actividades formativas que eventualmente en cada caso tengan que realizar cada uno de los/las postulantes.",
          item3Title: "Criterios de Valoración y Entrevista:",
          item3Text: "El Comité Académico y la Dirección de la carrera decidirán la admisión de postulantes en base al análisis de sus antecedentes y, a consideración del Comité Académico y la Dirección, realizar una entrevista que estará a cargo de la Dirección de la Carrera."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Documentación Obligatoria",
          admissionCondition: "Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo:",
          requirementsTitle: "Lista de Documentación a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, que incluya una foto digital.",
          doc2: "<strong>Ficha de preinscripción</strong> con el QR correspondiente. No se tomarán como válidas capturas de pantalla. Acceso en <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> (Frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años o más (Frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> (Frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> (Frente y dorso).",
          doc7: "<strong>Acreditar capacidad para leer y comprender textos editados en idioma inglés</strong> (en caso de no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lecto comprensión en dicho idioma).",
          doc8: "<strong>Dos cartas de recomendación</strong> (Pueden ser del ámbito académico y/o profesional).",
          extraInfoTitle: "En caso de título emitido por entidad extranjera:",
          extraInfoText: `1. El diploma de grado y el certificado analítico, con la firma de la autoridad educacional del país de origen certificada en el consulado respectivo de la República Argentina y validada en el Ministerio de Relaciones Exteriores de la Nación. Quedarán exceptuados aquellos países que hayan suscripto al Convenio de La Haya, en cuyo caso deberán presentar la apostilla correspondiente.<br><br>2. En caso de que los documentos originales se encuentren redactados en idioma extranjero, deberá presentar una traducción de cada uno de ellos realizada por Traductor/a Público/a de Registro, y legalizada en el Colegio de Traductores Públicos (Av. Callao 289, Capital Federal).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "15 Cuotas Mensuales",
          residentMonto: "$300.000.-",
          residentObs: "* Cuotas mensuales consecutivas.",
          nonResidentTitle: "Extranjeras/os No Residentes",
          nonResidentCuotas: "15 Cuotas Mensuales",
          nonResidentMonto: "240 USD",
          nonResidentObs: "* Cuotas mensuales consecutivas.",
          discountText: "Existe un <strong>50% de descuento</strong> para miembros de la Comunidad UNSAM (egresados, docentes y no docentes de nuestra universidad).",
          paymentText: "<strong>Aclaración:</strong> Los precios están sujetos a modificación."
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "Charlas Informativas y Consultas",
          charlaLabel: "Para notificarte de la próxima charla informativa deberás inscribirte:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp / Consultas:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos la información de nuestra Maestría y Especialización en Economía y Desarrollo del Turismo:",
          videoUrl: "https://eeyn.unsam.edu.ar/",
          videoBtnText: "+Info"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Para información sobre posgrados, contactarse a nuestro WhatsApp."
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  especializacion_turismo_cerrada: {
    name: "Especialización en Economía y Desarrollo del Turismo - Inscripciones Cerradas",
    emailTitle: "Especialización en Economía y Desarrollo del Turismo - EEyN UNSAM",
    blocks: [] // will be loaded dynamically by copying especializacion_turismo_abierta and modifying the alert
  },

  especializacion_gfp_abierta: {
    name: "Especialización en Gestión Financiera Pública - Inscripciones Abiertas",
    emailTitle: "Especialización en Gestión Financiera Pública con Enfoque a Resultados - EEyN UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Especialización en Gestión Financiera Pública con Enfoque a Resultados - EEyN UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimada/o, nos alegra saber de su interés por la Especialización.",
          introText: `Nos complace saber que nuestra <a href="https://www.unsam.edu.ar/escuelas/eeyn/700/economia/gestion-financiera-publica" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;"><strong>Especialización en Gestión Financiera Pública con Enfoque a Resultados</strong></a> logró despertar un interés para continuar con tu formación académica.<br><br>A continuación te compartimos toda la información necesaria para que puedas efectuar tu postulación, consideramos esta crucial y valiosa para ayudarte a tomar una decisión informada sobre la continuidad de tus estudios.<br><br>La Especialización en Gestión Financiera Pública con enfoque a resultados busca contribuir a la formación de profesionales con capacidades para planificar y administrar los procesos claves de la gestión financiera pública en materia fiscal, presupuestaria y gerencial. Se propone brindar una mirada innovadora respecto del rol decisivo de la gestión financiera pública en el logro de los resultados de política.<br><br>Esta necesidad de innovar en las prácticas gerenciales obedece al doble desafío que enfrentan las administraciones gubernamentales. Por un lado, la necesidad de intervenir en nuevas problemáticas sociales, económicas y políticas y por otro lado, la necesidad de dar respuesta a una ciudadanía que amplía y profundiza la demanda de bienes y servicios públicos.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "success",
          alertTitle: "Período de Postulación",
          alertContent: "Las postulaciones se encontrarán abiertas en <strong>octubre de 2026</strong>. Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "4 Cuatrimestres",
          card1Text: "La duración es de <strong>4 cuatrimestres (2 años)</strong>. La modalidad de cursada es <strong>presencial con parte de la carga virtual</strong>.",
          card2Label: "Sede de Cursada",
          card2Value: "Edificio Volta (UNSAM)",
          card2Text: `<a href="https://www.google.com/maps/place/Unsam+Posgrados/@-34.6055625,-58.3784183,15z/data=!4m6!3m5!1s0x95bccace13e1d0cd:0x3d2442f10b919226!8m2!3d-34.6055625!4d-58.3784183!16s%2Fg%2F11b_02bj05?entry=ttu" target="_blank" rel="noopener noreferrer" style="color: #254194; text-decoration: underline;">Pres. Roque Sáenz Peña 832, piso 2, CABA. Escuela de Economía y Negocios.</a>`,
          card3Label: "Esquema de Cursada Semanal (2 veces por semana)",
          card3Bullet1: "<strong>Jueves:</strong> De 19:00 a 21:00 hs.",
          card3Bullet2: "<strong>Sábados:</strong> De 9:00 a 13:00 hs.",
          card3Footer: "* Se cursa dos veces por semana en modalidad presencial con parte de la carga virtual."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "Condiciones de Admisión",
          introText: "Está destinada a estudiantes que ya cuentan con un título de grado en los siguientes campos de formación:",
          item1Title: "Campos Profesionales Destinatarios:",
          item1Text: "Economía, Ciencias Sociales, Abogacía, Estadística, Ingeniería, con preferente experiencia en el sector público (no excluyente).",
          item2Title: "Requisitos de Carga Horaria de Grado:",
          item2Text: "Las carreras universitarias deben contar con un mínimo de <strong>4 años de duración y 2600 horas</strong> reloj.",
          item3Title: "Otras Carreras Universitarias:",
          item3Text: "Podrán solicitar la inscripción cumpliendo con el plazo de duración (4 años y 2600 horas), demostrándose además una actuación laboral en el área de las finanzas públicas comprobable no inferior a los 5 años, siendo las autoridades de la carrera quienes evaluarán la pertinencia de la inscripción.",
          item4Title: "Títulos de Nivel Superior No Universitario:",
          item4Text: "En caso de poseer un título oficial de carreras de nivel superior no universitario, siempre y cuando cumplan con los 4 años de duración y 2600 horas, la dirección de la carrera evaluará la solicitud de inscripción analizando el título y los antecedentes."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Documentación Obligatoria",
          admissionCondition: "Para efectuar la postulación deberá enviar la documentación solicitada, en su conjunto y en formato PDF, a esta casilla de correo:",
          requirementsTitle: "Lista de Documentación a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, que incluya una foto digital.",
          doc2: "<strong>Ficha de preinscripción</strong> con el QR correspondiente. No se tomarán como válidas capturas de pantalla. Acceso en <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> (Frente y dorso).",
          doc4: "<strong>Título de grado</strong> de 4 años o más (Frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> (Frente y dorso).",
          doc6: "<strong>Partida de Nacimiento</strong> (Frente y dorso).",
          doc7: "<strong>Acreditar capacidad para leer y comprender textos editados en idioma inglés</strong> (en caso de no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lectocomprensión en dicho idioma).",
          doc8: "<strong>Dos cartas de recomendación</strong> (Pueden ser del ámbito profesional y/o académico).",
          extraInfoTitle: "En caso de título emitido por entidad extranjera:",
          extraInfoText: `El diploma de grado y el certificado analítico, con la firma de la autoridad educacional del país de origen certificada en el consulado respectivo de la República Argentina y validada en el Ministerio de Relaciones Exteriores de la Nación. Asimismo deberá presentar la partida de nacimiento apostillada.<br><br>Quedarán exceptuados aquellos países que hayan suscripto al Convenio de La Haya, en cuyo caso deberán presentar la apostilla correspondiente.<br><br>En caso de que los documentos originales se encuentren redactados en idioma extranjero, deberá presentar una traducción de cada uno de ellos realizada por Traductor/a Público/a de Registro, y legalizada en el Colegio de Traductores Públicos (Av. Callao 289, Capital Federal).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "20 Cuotas Mensuales",
          residentMonto: "$300.000.-",
          residentObs: "* Cuotas mensuales consecutivas.",
          nonResidentTitle: "Extranjeras/os No Residentes",
          nonResidentCuotas: "20 Cuotas Mensuales",
          nonResidentMonto: "240 USD",
          nonResidentObs: "* Cuotas mensuales consecutivas.",
          discountText: "Existe un <strong>50% de descuento</strong> para miembros de la Comunidad UNSAM (egresados, docentes y no docentes de nuestra universidad).",
          paymentText: "<strong>Las opciones de pago son:</strong> Transferencia bancaria, Rapipago, Red Link, Pago mis cuentas, Mercado Pago.<br><em>Los precios están sujetos a modificación.</em>"
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "Charlas Informativas y Consultas",
          charlaLabel: "Para notificarte de la próxima charla informativa deberás inscribirte:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por WhatsApp / Consultas:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Te compartimos más información sobre la propuesta académica:",
          videoUrl: "https://eeyn.unsam.edu.ar/",
          videoBtnText: "+Info"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Síguenos en nuestras redes:"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  especializacion_gfp_cerrada: {
    name: "Especialización en Gestión Financiera Pública - Inscripciones Cerradas",
    emailTitle: "Especialización en Gestión Financiera Pública con Enfoque a Resultados - EEyN UNSAM",
    blocks: [] // will be loaded dynamically by copying especializacion_gfp_abierta and modifying the alert
  },

  maestria_bionegocios_abierta: {
    name: "Maestría en Gestión de Bionegocios - Inscripciones Abiertas",
    emailTitle: "Maestría en Gestión de Bionegocios - EEyN UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Maestría en Gestión de Bionegocios - EEyN UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a:",
          introText: `Nos complace saber que la <strong><a href="https://www.unsam.edu.ar/escuelas/eeyn" target="_blank" rel="noopener noreferrer" style="color: #254194; font-weight: bold; text-decoration: underline;">Maestría en Gestión de Bionegocios</a></strong> despertó un interés para continuar con tu formación académica. A continuación te compartimos toda la información necesaria para que puedas efectuar tu postulación.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "info",
          alertTitle: "Inscripciones Próximamente",
          alertContent: "El comienzo de la cursada está previsto para <strong>Agosto 2027</strong>. Para efectuar tu postulación, deberás enviar la documentación obligatoria detallada a continuación, en su conjunto y en formato PDF, respondiendo a esta casilla de correo."
        }
      },
      {
        type: "generalInfo",
        data: {
          sectionTitle: "Información General y Cursada",
          card1Label: "Duración y Modalidad",
          card1Value: "1 Año y medio - A distancia",
          card1Text: "La cursada se desarrolla bajo modalidad a distancia, articulando <strong>550 horas</strong> de interacción pedagógica y <strong>2.450 horas</strong> de trabajo autónomo e investigación (3.000 horas totales equivalentes a 120 créditos).",
          card2Label: "Sede / Entorno de Cursada",
          card2Value: "Campus Virtual UNSAM",
          card2Text: "Desarrollado integralmente dentro de la plataforma virtual SIED UNSAM para garantizar flexibilidad y conectividad remota.",
          card3Label: "Esquema Horario",
          card3Bullet1: "<strong>Modalidad A Distancia:</strong> Clases sincrónicas y actividades asincrónicas a través del entorno virtual de la universidad.",
          card3Bullet2: "<strong>Flexibilidad pedagógica:</strong> Seguimiento continuo a través de la plataforma virtual con foros, talleres y material interactivo.",
          card3Footer: "* Los horarios y el cronograma definitivo serán informados previo al inicio de la cursada y están sujetos a modificaciones."
        }
      },
      {
        type: "about",
        data: {
          sectionTitle: "Sobre la Carrera",
          descriptionText: "La Maestría en Gestión de Bionegocios se presenta como una respuesta estratégica a las necesidades de formación de líderes en un sector con alto potencial transformador para la economía y sociedad. Desarrollada de manera conjunta entre la Escuela de Economía y Negocios (EEyN) y la Escuela de Bio y Nanotecnología (EByN) de la UNSAM, busca formar profesionales capaces de dirigir proyectos en la industria biotecnológica integrando conocimientos de biotecnología con habilidades de gestión empresarial, finanzas e innovación sostenible."
        }
      },
      {
        type: "admission",
        data: {
          sectionTitle: "Admisión y Documentación",
          admissionCondition: "Podrán postularse graduados/as de carreras universitarias de grado (Lic. en Administración, Economía, Contador Público, Biotecnología, Ing. Industrial, Ing. en Agrobiotecnología o afines) con planes de estudio de no menos de 4 años de duración y 2.100 horas reloj de interacción pedagógica. Las excepciones previstas por la normativa vigente serán evaluadas individualmente por el Comité Académico y la Secretaría de Posgrados.",
          requirementsTitle: "Lista de Documentación a Presentar:",
          doc1: "<strong>CV académico y profesional</strong> actualizado, con foto digital integrada.",
          doc2: "<strong>Ficha de preinscripción:</strong> No se admitirán capturas de pantalla de la misma. El trámite se inicia en el portal <a href='https://guarani3.unsam.edu.ar/preinscripcion/unsam/acceso' target='_blank' style='color: #254194; font-weight: bold; text-decoration: underline;'>SIU-Preinscripción</a>.",
          doc3: "<strong>DNI</strong> legible (frente y dorso).",
          doc4: "<strong>Título de grado</strong> legalizado de 4 años de duración o superior (frente y dorso).",
          doc5: "<strong>Certificado analítico de grado</strong> sellado y firmado (frente y dorso).",
          doc6: "<strong>Acreditación de inglés:</strong> constancia de capacidad de lectura y comprensión de textos en inglés. De no contar con un certificado, puede redactar una carta donde deje asentado su capacidad de lecto comprensión en dicho idioma.",
          doc7: "<strong>Dos cartas de recomendación:</strong> debidamente firmadas. Pueden ser del ámbito académico y/o profesional.",
          doc8: "<strong>Partida de Nacimiento</strong> legible. (Es válida la partida digital)",
          extraInfoTitle: "Títulos obtenidos en el extranjero:",
          extraInfoText: `El diploma de grado y el certificado analítico deberán contar con la firma de la autoridad educativa del país de origen, certificada por el Consulado de la República Argentina correspondiente y legalizada por el Ministerio de Relaciones Exteriores de la Nación. Quedarán exceptuados de dicha legalización los documentos emitidos en países adheridos al Convenio de La Haya, en cuyo caso, deberá presentarse la <strong>Apostilla de La Haya</strong> correspondiente.<br><br>En caso de que los documentos originales se encuentren redactados en idioma extranjero, deberá presentar una traducción de cada uno de ellos realizada por Traductor/a Público/a de Registro, y legalizada en el Colegio de Traductores Públicos (<a href='https://www.google.com/maps/place/Av.+Callao 289,+C1022+Cdad.+Aut%C3%B3noma+de+Buenos+Aires/@-34.6058605,-58.3918634,17z/data=!3m1!4b1!4m6!3m5!1s0x95bccac22c539783:0xa355d9479e995aa3!8m2!3d-34.6058605!4d-58.3918634!16s%2Fg%2F11mlcsr0_h?entry=ttu&g_ep=EgoyMDI2MDkzMC4wIKXMDSoASAFQAw%3D%3D' target='_blank' rel='noopener noreferrer' style='color: #254194; text-decoration: underline;'>Av. Callao 289, Capital Federal</a>).`
        }
      },
      {
        type: "tuition",
        data: {
          sectionTitle: "Aranceles y Medios de Pago",
          residentTitle: "Postulantes Residentes",
          residentCuotas: "Cohorte Agosto 2027",
          residentMonto: "A definir",
          residentObs: "* Se informará oportunamente.",
          nonResidentTitle: "Extranjeros No Residentes",
          nonResidentCuotas: "Cohorte Agosto 2027",
          nonResidentMonto: "A definir",
          nonResidentObs: "* Se informará oportunamente.",
          discountText: "<strong>Nota informativa:</strong> Los valores arancelarios para la cohorte Agosto 2027 aún no se encuentran definidos y serán informados con la apertura formal del período de preinscripción.<br><br><strong>Beneficio Comunidad UNSAM:</strong> Se prevén descuentos y aranceles preferenciales para miembros activos de la comunidad universitaria (egresados/as, docentes y nodocentes de UNSAM), así como convenios específicos institucionales.",
          paymentText: "<strong>Medios de Pago:</strong> Las opciones de pago se procesarán a través de los sistemas oficiales habilitados por la universidad (sistema SIRO / transferencias / billeteras virtuales)."
        }
      },
      {
        type: "cta",
        data: {
          sectionTitle: "¿Deseás recibir asesoramiento o asistir a charlas?",
          charlaLabel: "Notificaciones de la próxima charla:",
          charlaUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeOFIgYiN4uoG3lNVX-ObqbHlOPtWrGgsz6AgwL90KUc5QftA/viewform",
          charlaBtnText: "INSCRIBIRME AQUÍ",
          whatsappLabel: "Contacto directo por mensajería:",
          whatsappUrl: "https://wa.me/541168083537",
          whatsappBtnText: "WHATSAPP INFORMATIVO",
          videoLabel: "Más información sobre la Maestría en Gestión de Bionegocios:",
          videoUrl: "https://eeyn.unsam.edu.ar/",
          videoBtnText: "+Info"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta y/o inquietud.<br><br>¡Esperamos que puedas sumarte!<br><br>Atentamente,<br><strong>Escuela de Economía y Negocios - UNSAM</strong>"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  maestria_bionegocios_cerrada: {
    name: "Maestría en Gestión de Bionegocios - Inscripciones Cerradas",
    emailTitle: "Maestría en Gestión de Bionegocios - EEyN UNSAM",
    blocks: [] // will be loaded dynamically by copying maestria_bionegocios_abierta and modifying the alert
  },

  plantilla_para_todo_uso: {
    name: "Plantilla Genérica / Todo Uso",
    emailTitle: "Plantilla Genérica de Correo - UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Cabecera Oficial - UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a,",
          introText: `Este es un párrafo de ejemplo para que puedas redactar el contenido de tu correo electrónico. Puedes modificar directamente este texto una vez que pegues el diseño dentro del editor de Gmail o de tu cliente de correos preferido.<br><br>La estructura modular de esta plantilla te permite agregar múltiples párrafos, listas con viñetas o botones de llamado a la acción según las necesidades específicas de la comunicación.`
        }
      },
      {
        type: "alert",
        data: {
          alertType: "info",
          alertTitle: "Bloque Destacado / Aclaración",
          alertContent: "Este cuadro es ideal para destacar información clave, avisos administrativos, fechas límites o requisitos específicos. Su fondo grisáceo suave y el borde izquierdo azul atraen la atención del lector de manera elegante."
        }
      },
      {
        type: "targetAudience",
        data: {
          sectionTitle: "Listado de Puntos Importantes:",
          introText: "",
          item1Title: "Punto principal uno:",
          item1Text: "Aquí puedes ingresar detalles de cursada, horarios o requisitos específicos.",
          item2Title: "Punto principal dos:",
          item2Text: "Un renglón de texto adicional para describir aranceles, plazos o documentación.",
          item3Title: "Punto principal tres:",
          item3Text: "Cualquier otra aclaración institucional que requiera un orden visual limpio."
        }
      },
      {
        type: "singleButton",
        data: {
          btnText: "BOTÓN DE ACCIÓN / ENLACE WEB",
          btnUrl: "https://eeyn.unsam.edu.ar/",
          btnBgColor: "#254194"
        }
      },
      {
        type: "closing",
        data: {
          closingText: "Quedamos a tu entera disposición ante cualquier consulta o inquietud.<br><br>Atentamente,"
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Firma y Contacto"
        }
      },
      {
        type: "footer",
        data: {
          linkedinUrl: "https://ar.linkedin.com/company/eeyn-unsam",
          instagramUrl: "https://www.instagram.com/eeyn_unsam",
          twitterUrl: "https://x.com/eeyn_unsam",
          webUrl: "https://unsam.edu.ar",
          copyright: "&copy; 2026 Escuela de Economía y Negocios - UNSAM. Todos los derechos reservados."
        }
      }
    ]
  },

  plantilla_en_blanco: {
    name: "En Blanco (Crear desde 0)",
    emailTitle: "Nuevo Correo - EEyN UNSAM",
    blocks: [
      {
        type: "header",
        data: {
          headerImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1782495483/unnamed_sc5anc.jpg",
          headerImageAlt: "Cabecera Oficial - UNSAM"
        }
      },
      {
        type: "intro",
        data: {
          saludo: "Estimado/a {{nombre}},",
          introText: "Escribí aquí el contenido de tu correo o agregá más bloques desde el panel izquierdo."
        }
      },
      {
        type: "signature",
        data: {
          signatureImageUrl: "https://res.cloudinary.com/dinnx4lo9/image/upload/v1789657920/PIE_DE_PAGINA_lavzbp.jpg",
          signatureImageAlt: "Secretaría de Posgrados - Escuela de Economía y Negocios - UNSAM"
        }
      }
    ]
  }
};

// Initialize closed templates by cloning open ones and changing the alert block
DEFAULT_TEMPLATES.finanzas_cerradas.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.finanzas_abiertas.blocks));
const finAlertBlock = DEFAULT_TEMPLATES.finanzas_cerradas.blocks.find(b => b.type === "alert");
if (finAlertBlock) {
  finAlertBlock.data.alertType = "danger";
  finAlertBlock.data.alertTitle = "Estado de postulaciones";
  finAlertBlock.data.alertContent = "Actualmente las preincripciones y postulaciones se encuentran <strong>cerradas</strong> (abrirán nuevamente en <strong>octubre de 2026</strong>). Podés aprovechar este lapso para reunir la documentación detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.especializacion_getec_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.especializacion_getec_abierta.blocks));
const getecAlertBlock = DEFAULT_TEMPLATES.especializacion_getec_cerrada.blocks.find(b => b.type === "alert");
if (getecAlertBlock) {
  getecAlertBlock.data.alertType = "danger";
  getecAlertBlock.data.alertTitle = "Estado de postulaciones";
  getecAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong>. Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.maestria_getec_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.maestria_getec_abierta.blocks));
const maestriaAlertBlock = DEFAULT_TEMPLATES.maestria_getec_cerrada.blocks.find(b => b.type === "alert");
if (maestriaAlertBlock) {
  maestriaAlertBlock.data.alertType = "danger";
  maestriaAlertBlock.data.alertTitle = "Estado de postulaciones";
  maestriaAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong>. Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.doctorado_ciencias_economicas_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.doctorado_ciencias_economicas_abierta.blocks));
const doctoradoAlertBlock = DEFAULT_TEMPLATES.doctorado_ciencias_economicas_cerrada.blocks.find(b => b.type === "alert");
if (doctoradoAlertBlock) {
  doctoradoAlertBlock.data.alertType = "danger";
  doctoradoAlertBlock.data.alertTitle = "Estado de postulaciones";
  doctoradoAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong>. Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.doctorado_economia_innovacion_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.doctorado_economia_innovacion_abierta.blocks));
const ecoInnovAlertBlock = DEFAULT_TEMPLATES.doctorado_economia_innovacion_cerrada.blocks.find(b => b.type === "alert");
if (ecoInnovAlertBlock) {
  ecoInnovAlertBlock.data.alertType = "danger";
  ecoInnovAlertBlock.data.alertTitle = "Estado de postulaciones";
  ecoInnovAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong>. Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.maestria_turismo_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.maestria_turismo_abierta.blocks));
const turismoAlertBlock = DEFAULT_TEMPLATES.maestria_turismo_cerrada.blocks.find(b => b.type === "alert");
if (turismoAlertBlock) {
  turismoAlertBlock.data.alertType = "danger";
  turismoAlertBlock.data.alertTitle = "Estado de postulaciones";
  turismoAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong> (abrirán nuevamente en <strong>octubre de 2026</strong>). Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.especializacion_turismo_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.especializacion_turismo_abierta.blocks));
const espTurismoAlertBlock = DEFAULT_TEMPLATES.especializacion_turismo_cerrada.blocks.find(b => b.type === "alert");
if (espTurismoAlertBlock) {
  espTurismoAlertBlock.data.alertType = "danger";
  espTurismoAlertBlock.data.alertTitle = "Estado de postulaciones";
  espTurismoAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong> (abrirán nuevamente del <strong>26/10/2026 al 11/12/2026</strong>). Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.especializacion_gfp_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.especializacion_gfp_abierta.blocks));
const espGfpAlertBlock = DEFAULT_TEMPLATES.especializacion_gfp_cerrada.blocks.find(b => b.type === "alert");
if (espGfpAlertBlock) {
  espGfpAlertBlock.data.alertType = "danger";
  espGfpAlertBlock.data.alertTitle = "Estado de postulaciones";
  espGfpAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong> (abrirán nuevamente en <strong>octubre de 2026</strong>). Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}

DEFAULT_TEMPLATES.maestria_bionegocios_cerrada.blocks = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES.maestria_bionegocios_abierta.blocks));
const bioAlertBlock = DEFAULT_TEMPLATES.maestria_bionegocios_cerrada.blocks.find(b => b.type === "alert");
if (bioAlertBlock) {
  bioAlertBlock.data.alertType = "danger";
  bioAlertBlock.data.alertTitle = "Estado de postulaciones";
  bioAlertBlock.data.alertContent = "Actualmente las preinscripciones y postulaciones se encuentran <strong>cerradas</strong> (el comienzo de la cursada está previsto para <strong>Agosto de 2027</strong>). Podés aprovechar este lapso para reunir la documentación obligatoria detallada a continuación. La postulación se realiza enviando toda la documentación completa en un único archivo PDF a esta casilla de correo.";
}







