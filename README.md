# Steam Family Organizer

See who shared each game in your Steam Library. This Millennium plugin splits the Steam Families section into collapsible groups by owner, using Steam’s own library list and filters.

## Installation

1. Install [Millennium](https://steambrew.app/) and exit Steam completely.
2. Extract this project into a folder named `family-organizer` inside Millennium’s plugins directory. On Windows this is usually `Steam\millennium\plugins\family-organizer`. Check that both `plugin.json` and `.millennium/Dist/index.js` are inside it.
3. Start Steam, enable **Steam Family Organizer** in Millennium and restart Steam.
4. In Library, turn on **Group by Library** and turn off sorting by recent activity. Toggle grouping off and on if the old section remains visible.

Press **Alt + Shift + F** in the main Steam window to see diagnostic counts. Click the panel to close it. Disable the plugin and restart Steam to restore the default view.

## Compatibility and privacy

Version 0.4.0 was tested on one Windows installation with Millennium 3.7.0. Steam updates may change the internal interfaces it uses. A title with multiple copies is grouped under the account Steam reports. Names depend on the client. Other views using shared collections may also change. Diagnostic text is currently in Spanish.

The plugin runs locally in the Steam client. It has no backend, makes no external requests and does not change game licenses or create saved personal collections. This is an independent community project.

## Development

The editable, unminified JavaScript source is `.millennium/Dist/index.js`. No compilation is needed for manual installation. Run `node test.cjs` from the project root to exercise the fallback grouping logic with synthetic data. For a live check, compare the family count before installation with the sum of the owner counts using the same filters, expand the groups and open a game.

## Español

El plugin divide el grupo familiar de la biblioteca en secciones desplegables por propietario. Para instalarlo, seguí [las instrucciones en español](LEEME.txt). Si hay varias copias de un juego, se muestra bajo la cuenta que indica Steam. El código funciona localmente y no cambia tus licencias ni crea colecciones personales.
