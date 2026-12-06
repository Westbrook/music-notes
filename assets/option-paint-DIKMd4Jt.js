import{a as e}from"./ui-runtime-DY32O9VD.js";import{aY as r,bl as x,aX as a}from"./offline-status-PSbu6X-C.js";const u=e`clamp(0ms, var(--en-dialog-enter-duration, ${r("--en-duration-enter")}), 500ms)`,v=e`clamp(0ms, var(--en-dialog-exit-duration, ${r("--en-duration-exit")}), 500ms)`,n=e`clamp(0px, ${r("--en-motion-surface-offset")}, 8px)`,$=e`clamp(.95, ${r("--en-motion-surface-scale")}, 1)`,t=e`var(--_en-surface-duration, 0ms) var(--_en-surface-ease, linear)`,w=e`opacity var(--_en-surface-opacity-duration, 0ms) var(--_en-surface-ease, linear), translate ${t}, scale ${t}, display ${t} allow-discrete, overlay ${t} allow-discrete`;function _(o,f,h,i,d=e``,s="popup"){const c=s==="dialog"?e`clamp(0ms, var(--en-dialog-enter-duration, ${r("--en-duration-enter")}), 500ms)`:e`clamp(0ms, var(--en-popup-enter-duration, ${r("--en-duration-enter")}), 500ms)`,g=s==="dialog"?e`clamp(0ms, var(--en-dialog-exit-duration, ${r("--en-duration-exit")}), 500ms)`:e`clamp(0ms, var(--en-popup-exit-duration, ${r("--en-duration-exit")}), 500ms)`,b=s==="dialog"?e`var(--en-dialog-enter-ease, ${r("--en-ease-enter")})`:e`var(--en-popup-enter-ease, ${r("--en-ease-enter")})`,m=s==="dialog"?e`var(--en-dialog-exit-ease, ${r("--en-ease-exit")})`:e`var(--en-popup-exit-ease, ${r("--en-ease-exit")})`,l=e`:where(${o})${d}`,p=e`${f}${d}`,k=e`${h}${d}`;return e`
    @supports (transition-behavior: allow-discrete) and (overlay: auto) {
      ${l} {
        --_en-surface-duration: ${g};
        --_en-surface-opacity-duration: ${g};
        --_en-surface-ease: ${m};
        opacity: 0;
        transition: ${w};
      }
      ${p} {
        --_en-surface-duration: ${c};
        /* Modal and menu entry keep content opaque. Fade surfaces reverse
           from their current opacity when reopened during exit. */
        --_en-surface-opacity-duration: ${i==="fade"?c:e`0ms`};
        --_en-surface-ease: ${b};
        opacity: 1;
      }
      ${k} { pointer-events: none; }
      ${i==="elevation"?e`
        /* Opaque command content and its primary focus contour are immediate.
           Elevation adds entry paint without corrupting measured iPhone geometry. */
        @keyframes en-surface-elevation { from { box-shadow: none; } }
        ${p} { animation: en-surface-elevation ${c} ${b}; }
      `:e``}
      @starting-style { ${p} { opacity: ${i==="fade"?0:1}; } }
    }
    @media (prefers-reduced-motion: reduce) {
      ${l} { transition: none !important; animation: none !important; }
    }
    @media (forced-colors: active) {
      ${l} { animation: none; }
    }
  `}const B=e`
  ${_(e`dialog:is(.en-dialog, .en-drawer)`,e`dialog:is(.en-dialog, .en-drawer)[open]`,e`dialog:is(.en-dialog, .en-drawer):not([open])`,"move",e``,"dialog")}
  @supports (transition-behavior: allow-discrete) and (overlay: auto) {
    dialog:is(.en-dialog, .en-drawer) {
      --_en-surface-x: 0px;
      --_en-surface-y: ${n};
      translate: var(--_en-surface-x) var(--_en-surface-y);
      scale: ${$};
    }
    /* Share modal travel distance; attachment selects its axis and sign.
       Keep the drawer unscaled so its attached edge stays flush. */
    dialog.en-drawer { --_en-surface-x: ${n}; --_en-surface-y: 0px; scale: 1; }
    dialog.en-drawer:is([data-placement='start'], [data-placement='left']) { --_en-surface-x: calc(-1 * ${n}); }
    dialog.en-drawer[data-placement='end']:dir(rtl) { --_en-surface-x: calc(-1 * ${n}); }
    dialog.en-drawer[data-placement='start']:dir(rtl) { --_en-surface-x: ${n}; }
    dialog.en-drawer:is([data-placement='top'], [data-placement='bottom']) { --_en-surface-x: 0px; --_en-surface-y: ${n}; }
    dialog.en-drawer[data-placement='top'] { --_en-surface-y: calc(-1 * ${n}); }
    dialog:is(.en-dialog, .en-drawer)[open] { translate: 0px 0px; scale: 1; }
    @starting-style {
      dialog:is(.en-dialog, .en-drawer)[open] {
        translate: var(--_en-surface-x) var(--_en-surface-y);
        scale: ${$};
      }
      dialog.en-drawer[open] { scale: 1; }
    }
    dialog:is(.en-dialog, .en-drawer)::backdrop {
      opacity: 0;
      transition: opacity ${v} var(--en-dialog-exit-ease, ${r("--en-ease-exit")}), display ${v} allow-discrete, overlay ${v} allow-discrete;
    }
    dialog:is(.en-dialog, .en-drawer)[open]::backdrop {
      opacity: 1;
      transition: opacity ${u} var(--en-dialog-enter-ease, ${r("--en-ease-enter")}), display ${u} allow-discrete, overlay ${u} allow-discrete;
    }
    dialog:is(.en-dialog, .en-drawer):not([open])::backdrop { pointer-events: none; }
    @starting-style { dialog:is(.en-dialog, .en-drawer)[open]::backdrop { opacity: 0; } }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog:is(.en-dialog, .en-drawer) { translate: none !important; scale: none !important; }
    dialog:is(.en-dialog, .en-drawer)::backdrop { transition: none !important; }
  }
`,y={segmented:{scale:e`var(--en-segmented-pressed-scale, 1)`,offset:e`var(--en-segmented-pressed-offset, 0px)`,press:e`var(--en-segmented-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-segmented-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-segmented-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-segmented-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-segmented-pressed-color, ${r("--en-color-text")}); border-color: var(--en-segmented-pressed-border-color, ${r("--en-color-boundary")});`},accordion:{scale:e`var(--en-accordion-pressed-scale, 1)`,offset:e`var(--en-accordion-pressed-offset, 0px)`,press:e`var(--en-accordion-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-accordion-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-accordion-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-accordion-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-accordion-pressed-color, ${r("--en-color-text")});`},tab:{scale:e`var(--en-tab-pressed-scale, 1)`,offset:e`var(--en-tab-pressed-offset, 0px)`,press:e`var(--en-tab-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-tab-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-tab-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-tab-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-tab-pressed-color, var(--en-tab-color, ${r("--en-color-action-text")}));`},rating:{scale:e`var(--en-rating-pressed-scale, var(--_en-source-rating-pressed-scale, 1))`,offset:e`var(--en-rating-pressed-offset, var(--_en-source-rating-pressed-offset, 0px))`,press:e`var(--en-rating-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-rating-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-rating-pressed-shadow, var(--_en-source-rating-pressed-shadow, 0 0 0 0 transparent))`,paint:e`background: var(--en-rating-pressed-background, var(--_en-source-rating-pressed-background, ${r("--en-color-accent-subtle")})); color: var(--en-rating-pressed-color, ${r("--en-color-text")});`},"combobox-trigger":{scale:e`var(--en-combobox-trigger-pressed-scale, 1)`,offset:e`var(--en-combobox-trigger-pressed-offset, 0px)`,press:e`var(--en-combobox-trigger-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-combobox-trigger-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-combobox-trigger-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-combobox-trigger-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-combobox-trigger-pressed-color, ${r("--en-color-text")});`},navigation:{scale:e`var(--en-navigation-pressed-scale, 1)`,offset:e`var(--en-navigation-pressed-offset, 0px)`,press:e`var(--en-navigation-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-navigation-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-navigation-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-navigation-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-navigation-pressed-color, ${r("--en-color-action-text")});`},"editor-token":{scale:e`var(--en-editor-token-pressed-scale, 1)`,offset:e`var(--en-editor-token-pressed-offset, 0px)`,press:e`var(--en-editor-token-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-editor-token-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-editor-token-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-editor-token-pressed-background, ${r("--en-color-accent-subtle")}); color: var(--en-editor-token-pressed-color, var(--en-editor-token-color, ${r("--en-color-text")})); border-color: var(--en-editor-token-pressed-border-color, var(--en-editor-token-border-color, ${r("--en-color-line")}));`},option:{scale:e`var(--en-option-pressed-scale, 1)`,offset:e`var(--en-option-pressed-offset, 0px)`,press:e`var(--en-option-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-option-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-option-pressed-shadow, 0 0 0 0 transparent)`,paint:e``},calendar:{scale:e`var(--en-calendar-pressed-scale, 1)`,offset:e`var(--en-calendar-pressed-offset, 0px)`,press:e`var(--en-calendar-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-calendar-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-calendar-pressed-shadow, 0 0 0 0 transparent)`,paint:e``},checkbox:{scale:e`var(--en-checkbox-pressed-scale, 1)`,offset:e`var(--en-checkbox-pressed-offset, 0px)`,press:e`var(--en-checkbox-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-checkbox-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-checkbox-pressed-shadow, inset 0 0 0 1px currentColor)`,paint:e`border-color: var(--en-checkbox-pressed-border-color, ${r("--en-color-action-pressed")});`},radio:{scale:e`var(--en-radio-pressed-scale, 1)`,offset:e`var(--en-radio-pressed-offset, 0px)`,press:e`var(--en-radio-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-radio-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-radio-pressed-shadow, inset 0 0 0 1px currentColor)`,paint:e`border-color: var(--en-radio-pressed-border-color, ${r("--en-color-action-pressed")});`},switch:{scale:e`var(--en-switch-pressed-scale, 1)`,offset:e`var(--en-switch-pressed-offset, 0px)`,press:e`var(--en-switch-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-switch-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-switch-pressed-shadow, inset 0 0 0 1px currentColor)`,paint:e`border-color: var(--en-switch-pressed-border-color, ${r("--en-color-action-pressed")});`},select:{scale:e`var(--en-select-pressed-scale, 1)`,offset:e`var(--en-select-pressed-offset, 0px)`,press:e`var(--en-select-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-select-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-select-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-select-pressed-background, var(--en-input-background, ${r("--en-color-accent-subtle")})); color: var(--en-select-pressed-color, var(--en-input-color, ${r("--en-color-text")}));`},"number-step":{scale:e`var(--en-number-step-pressed-scale, var(--en-button-pressed-scale, 1))`,offset:e`var(--en-number-step-pressed-offset, var(--en-button-pressed-offset, 0px))`,press:e`var(--en-number-step-press-duration, ${r("--en-duration-press")})`,release:e`var(--en-number-step-release-duration, ${r("--en-duration-release")})`,shadow:e`var(--en-number-step-pressed-shadow, 0 0 0 0 transparent)`,paint:e`background: var(--en-number-step-pressed-background, var(--en-button-pressed-background, ${r("--en-color-accent-subtle")}));`}};function M(o){return e`
    ${o.motion===!1?e``:x(o.base,e`${o.pressed}:not([aria-disabled='true']):not(:disabled):not([data-press='none']):not([data-reorderable])`,y.option)}
    ${o.base} {
      /* Reset each row's state slots: a nested option must not inherit its parent's state. */
      --_en-option-selected-background: initial;
      --_en-option-selected-color: initial;
      --_en-option-active-background: initial;
      --_en-option-active-color: initial;
      --_en-option-hover-background: initial;
      --_en-option-hover-color: initial;
      --_en-option-pressed-background: initial;
      --_en-option-pressed-color: initial;
      --_en-option-disabled-background: initial;
      --_en-option-disabled-color: initial;
      --_en-option-rest-background: var(--en-option-rest-background, var(--en-option-background));
      --_en-option-rest-color: var(--en-option-rest-color, var(--en-option-color));
      background: var(--_en-option-disabled-background, var(--_en-option-pressed-background, var(--_en-option-hover-background, var(--_en-option-active-background, var(--_en-option-selected-background, var(--_en-option-rest-background, ${o.restBackground}))))));
      color: var(--_en-option-disabled-color, var(--_en-option-pressed-color, var(--_en-option-hover-color, var(--_en-option-active-color, var(--_en-option-selected-color, var(--_en-option-rest-color, ${o.restColor}))))));
      font-weight: ${a("--en-option-font-weight",e`inherit`)};
    }
    ${o.selected?e`${o.selected} {
      --_en-option-selected-background: ${a("--en-option-selected-background",a("--en-option-background",r("--en-color-selected")))};
      --_en-option-selected-color: ${a("--en-option-selected-color",a("--en-option-color",o.selectedColor??o.restColor))};
      font-weight: ${a("--en-option-selected-font-weight",a("--en-option-font-weight",r("--en-font-label-strong-weight")))};
    }`:e``}
    @media (hover: hover) { ${o.hover} {
      --_en-option-hover-background: ${a("--en-option-hover-background",a("--en-option-background",o.hoverBackground))};
      /* With neither override set, the state slot is invalid and falls through
         to active/selected/rest paint, rather than resetting it. */
      --_en-option-hover-color: var(--en-option-hover-color, var(--en-option-color));
    } }
    ${o.focus?e`${o.focus} {
      --_en-option-hover-background: ${a("--en-option-hover-background",a("--en-option-background",o.hoverBackground))};
      --_en-option-hover-color: var(--en-option-hover-color, var(--en-option-color));
    }`:e``}
    ${o.active?e`${o.active} {
      --_en-option-active-background: var(--en-option-active-background, var(--en-option-background));
      --_en-option-active-color: var(--en-option-active-color, var(--en-option-color));
    }`:e``}
    ${o.pressed} {
      --_en-option-pressed-background: var(--en-option-pressed-background, var(--en-option-background, color-mix(in srgb, ${o.hoverBackground} 82%, currentColor)));
      --_en-option-pressed-color: var(--en-option-pressed-color, var(--en-option-color));
    }
    ${o.disabled} {
      --_en-option-disabled-background: var(--en-option-disabled-background, var(--en-option-background));
      --_en-option-disabled-color: ${a("--en-option-disabled-color",a("--en-option-color",r("--en-color-text-muted")))};
    }
  `}export{B as m,_ as n,M as o,y as p,w as s};
