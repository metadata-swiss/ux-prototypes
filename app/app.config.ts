// Look of the Swiss federal design system (decision E13, path A). The colour scales are defined in
// app/assets/css/main.css: red brand colour as "primary" (links, active states, outline buttons) and
// blue-grey as "secondary" (filled buttons, as "btn--filled" in the design system).
// Stage 1 of the comparison with CD Bund (20 November 2026): the components take the size, borders, shadows and
// weights of the design system (css/components/*.postcss of github.com/swiss/designsystem 1.0.5).

/** Form fields: 44 px high, dark grey border, slight shadow, almost square (design system "input") */
const field = {
  slots: {
    base: 'rounded-xs shadow-xs'
  },
  variants: {
    variant: {
      outline: 'ring-(--ui-border-input)'
    },
    size: {
      sm: { base: 'px-3 py-1.5 text-sm/5' },
      md: { base: 'px-3 py-2.5 text-base/6' },
      lg: { base: 'px-4 py-3 text-base/6' }
    }
  }
}

/**
 * Selected option in lists and menus (select, select menu, input menu, dropdown and context menu): light grey
 * background in addition to the check mark (project owner, 10 December 2026; first in the role menu). The hover
 * colour stays lighter (bg-elevated/50), so the selected and the hovered option can be told apart.
 */
const selectedItem = 'data-[state=checked]:before:bg-elevated data-highlighted:data-[state=checked]:before:bg-elevated data-[state=checked]:text-highlighted'
const fieldWithList = { ...field, slots: { ...field.slots, item: selectedItem } }

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'swiss-red',
      secondary: 'swiss-slate',
      neutral: 'gray'
    },

    // Buttons: 44 px high with 16 px text ("btn--base"), 34 px small ("btn--sm"); filled buttons are bold,
    // outline and ghost buttons regular
    button: {
      defaultVariants: {
        // Filled buttons are blue-grey in the design system; red stays for links and outline buttons
        color: 'secondary'
      },
      variants: {
        size: {
          sm: { base: 'px-3 py-1.5 text-sm gap-1.5' },
          md: { base: 'px-4 py-2.5 text-base gap-2' },
          lg: { base: 'px-5 py-3 text-base gap-2' }
        }
      },
      compoundVariants: [
        { variant: 'solid', class: 'font-bold' },
        { size: 'sm', square: true, class: 'p-2' },
        { size: 'md', square: true, class: 'p-3' },
        { size: 'lg', square: true, class: 'p-3.5' }
      ]
    },

    input: field,
    textarea: field,
    select: fieldWithList,
    selectMenu: fieldWithList,
    inputMenu: fieldWithList,
    dropdownMenu: { slots: { item: selectedItem } },
    contextMenu: { slots: { item: selectedItem } },

    // Cards lie on the page with a soft shadow and without a border ("card--default"); in dark mode, where a
    // shadow is invisible, the thin border stays
    card: {
      slots: {
        root: 'rounded-sm'
      },
      variants: {
        variant: {
          outline: { root: 'ring-0 shadow-lg' }
        }
      }
    },

    // Badges are pills with a light background and dark text, without a border ("badge")
    badge: {
      variants: {
        size: {
          xs: { base: 'rounded-full px-1.5' },
          sm: { base: 'rounded-full px-2' },
          md: { base: 'rounded-full px-2.5' },
          lg: { base: 'rounded-full px-3' },
          xl: { base: 'rounded-full px-3.5' }
        }
      },
      compoundVariants: [
        { variant: 'subtle', class: 'ring-0' }
      ]
    },

    // Breadcrumb: small and grey, the current page not highlighted, hidden on small screens ("breadcrumb")
    breadcrumb: {
      slots: {
        root: 'max-lg:hidden',
        link: 'text-sm'
      },
      // Compound rules come after the colour rules of Nuxt UI, so they replace the red of the current page
      compoundVariants: [
        { active: true, class: { link: 'text-muted font-normal' } },
        { active: false, disabled: false, to: true, class: { link: 'text-muted hover:text-primary' } }
      ]
    },

    // Accordion: lines above and below each item, bold titles that turn red on hover ("accordion")
    accordion: {
      slots: {
        item: 'border-b border-default first:border-t last:border-b',
        trigger: 'px-2 py-4 text-base font-bold hover:text-primary transition-colors',
        body: 'px-2 text-base'
      }
    },

    // Table header: light background, small capitals ("table")
    table: {
      slots: {
        thead: 'bg-elevated',
        th: 'text-xs font-bold uppercase tracking-wide text-toned'
      }
    },

    // Stage 2 (page patterns): page width and side margins of the design system ("container": up to 1544 px)
    container: {
      base: 'px-4 sm:px-9 lg:px-10 xl:px-12'
    },

    // Sections and hero start on the left, with the spacing and heading sizes of the design system
    // ("section": 56 / 80 px, "h2": text--2xl, "h1": text--3xl)
    pageSection: {
      slots: {
        container: 'py-14 lg:py-20 gap-8 sm:gap-10',
        title: 'text-2xl lg:text-3xl xl:text-4xl font-bold tracking-normal',
        description: 'text-base lg:text-lg'
      },
      variants: {
        orientation: {
          vertical: {
            headline: 'justify-start',
            leading: 'justify-start',
            title: 'text-start',
            description: 'text-start text-pretty',
            links: 'justify-start'
          }
        }
      }
    },
    pageHero: {
      slots: {
        container: 'py-14 lg:py-20 gap-10 lg:gap-16',
        title: 'text-3xl lg:text-4xl xl:text-5xl font-bold tracking-normal',
        description: 'text-base lg:text-lg'
      },
      variants: {
        orientation: {
          vertical: {
            headline: 'justify-start',
            wrapper: 'text-start',
            links: 'justify-start'
          }
        }
      }
    },

    // Clickable cards: a stronger shadow on hover ("card--clickable"); group/card for the arrow button
    pageCard: {
      slots: {
        root: 'group/card rounded-sm'
      },
      variants: {
        variant: {
          outline: { root: 'ring-0 shadow-lg' }
        }
      },
      compoundVariants: [
        { variant: 'outline', to: true, class: { root: 'hover:bg-default hover:shadow-2xl transition-shadow duration-300' } }
      ]
    },

    // Signed-in area without the dashboard sidebar (20 November 2026): the panels of the pages render as plain page
    // content; the navbar becomes a small label row with the actions of the page
    dashboardPanel: {
      slots: {
        root: 'min-h-0 lg:not-last:border-e-0',
        body: 'p-0 sm:p-0 overflow-visible gap-6'
      }
    },
    dashboardNavbar: {
      slots: {
        root: 'h-auto min-h-10 border-none px-0 sm:px-0 pb-4',
        title: 'text-sm font-normal text-muted',
        toggle: 'hidden'
      }
    },
    dashboardSidebarCollapse: {
      base: 'hidden lg:hidden'
    },

    // The portal header scrolls away (decision E13): side columns stick to the top of the window, not below it
    pageAside: {
      slots: {
        root: 'lg:top-0 lg:max-h-screen'
      }
    },

    // Underlined tabs: the line under the selected tab is 3 px everywhere (also in the main navigation in
    // components/site/Header.vue), 0.6rem (about 10 px) below the label (project owner, 9 December 2026; before 4 px).
    // It sits on top of the grey divider instead of covering it, so the divider stays visible below it.
    tabs: {
      compoundVariants: [{
        orientation: 'horizontal',
        variant: 'link',
        class: {
          list: 'pb-0',
          indicator: 'bottom-0 h-[3px]',
          trigger: 'pb-[0.6rem]'
        }
      }]
    }
  }
})
