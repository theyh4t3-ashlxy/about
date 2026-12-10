**[here](https://theyh4t3-ashlxy.github.io/about/)** is the website.

### why?

roblox already built a clean web component library in [`rbxinfra/foundation-web`](https://github.com/rbxinfra/foundation-web), wrapping radix ui primitives with tailwind utilities and foundation design tokens. on main hubs like the home page, that unified setup looks cohesive. once you click a couple menus deeper on the live site, though, you run into nearly two decades of leftover architecture stacked underneath. parts of the platform drag around 2008 engine assumptions, 2018 web templates, and older uiblox or mui wrappers that never got replaced alongside the newer outer shell.

roblox also started gating basic app and website color themes behind a paid roblox plus subscription, including the crimson `"the hollow"` halloween background from october. paying monthly just to change background colors feels even stranger when half the website is still stuck on older templates.

obviously a small static webpage does not have to support millions of legacy endpoints, old payment forms, or years of backwards compatibility like roblox does. the point of putting this together was seeing how `@rbx/foundation-ui` and `@rbx/foundation-tailwind` hold up on a standalone dashboard when every card, modal, dropdown, and theme surface pulls from the same design system with none of that old baggage behind it.

### what live roblox leaves unmigrated

even with the updated dark theme, rounded pill search bar, and minimal sidebar sitting around the outside of the website, several everyday pages drop straight back into older layouts as soon as you open them:

- **inventory:** the top bar, navigation sidebar, and corner chat dock all use the newer dark styling, while the inventory body itself is stuck in 2023. the category list uses flat grey panels with a straight white bar along the left edge, `Get More` is a bright rectangular blue button, and the `< Page 1 >` pagination and boxy item tiles clash with the rounded recommended shelf right below them.
- **username change dialog:** the settings page uses the updated sidebar highlight, muted verified pills, and thin outlined dropdown boxes. the moment you click edit on your username without enough robux, the page opens an older mismatched grey `Insufficient Funds` dialog with an `X` in the upper corner and a stark solid white `Buy` button straight out of the older web templates.

### so.. what does this contain, then?

a personal dashboard built on top of those foundation react, radix ui, and tailwind packages, organized into tabs for system details, projects, captures, and known issues. because the public mirror comes from an extracted internal repository, some components are missing from the source and internal links go nowhere, so wiring up translucent cards and custom surfaces with the tailwind v3 preset takes manual wrangling.

there are also a few details worth noting about how the interactive parts work:

- **color presets without roblox plus:** the settings modal recreates the kind of color customization locked behind roblox plus without charging a monthly fee. you can switch between auto, light, and dark appearance modes, pick from lighter or darker accent presets, or turn on `classic red` and the crimson `halloween` mode with roblox's halloween artwork layered behind translucent cards while keeping the mode selector unlocked. under `ashley's choices`, there is also a custom `foundation blue` preset. roblox normally confines that signature blue to action buttons over neutral black backgrounds for a safe corporate look, whereas `foundation blue` spreads it across the canvas, borders, and cards so the whole interface goes blue without breaking text contrast. if none of the presets fit, the procedural canvas picker generates matching dark and light palettes from any hex value.
- **extra interaction controls:** beyond themes, the settings dialog includes synthesized web audio mechanical switch clicks (`thock`, `clicky`, and `pop`), an optional retro crt scanline overlay, a keyboard shortcuts sheet, a `lab` tab, and a persona picker to swap avatar expressions and active status tags. every modal, switch, and segmented control uses the same foundation tokens so nothing flashes back to a mismatched white button when you open a dialog.
- **simulated telemetry:** the top status pills and hardware bar (`plug in ac`, `randomize`, battery percentage, temperature, and fan speed) are simulated in the browser. static sites hosted on github pages cannot read real battery sensors, thermal readings, or bios details anyway, so those numbers exist purely to test contrast across theme presets without leaking real machine telemetry or firmware info.
