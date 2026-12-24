# UINodex Examples

Native mobile screens for Home Assistant, Shelly, Tasmota and RSS, written as JSON. **[Try them in your browser](https://uinodex.com/examples)**: no account, device or API key needed.

[![Tapping Movie mode and Leaving home runs the scene actions shown in the JSON: lights, air conditioner and power readings change](media/demo.gif)](https://uinodex.com/examples/home-assistant)

The recording shows the [Home Assistant example](examples/home-assistant) with sample data in the web Player. Each tap runs the action highlighted in its JSON.

These are [A2UI 1.0](https://a2ui.org/) screens for [UINodex](https://uinodex.com), a React Native A2UI client. In the [Android app](https://play.google.com/store/apps/details?id=com.uinodex.app) the same JSON renders with native components, never a WebView, and can connect to your own services.

## Examples

| | Example | Try in Player | Source |
| --- | --- | --- | --- |
| [<img src="media/home-assistant.png" width="130" alt="Home Assistant example screen">](https://uinodex.com/examples/home-assistant) | **Home Assistant** | [Adjust lights and run a scene](https://uinodex.com/examples/home-assistant) | [Nodex, MCP and REST templates](examples/home-assistant) |
| [<img src="media/shelly.png" width="130" alt="Shelly example screen">](https://uinodex.com/examples/shelly) | **Shelly** | [Change a sample power load](https://uinodex.com/examples/shelly) | [Nodex and REST template](examples/shelly) |
| [<img src="media/tasmota.png" width="130" alt="Tasmota example screen">](https://uinodex.com/examples/tasmota) | **Tasmota** | [Refresh a sensor reading](https://uinodex.com/examples/tasmota) | [Nodex and REST template](examples/tasmota) |
| [<img src="media/rss-reader.png" width="130" alt="RSS reader example screen">](https://uinodex.com/examples/rss-reader) | **RSS reader** | [Open a story from a feed](https://uinodex.com/examples/rss-reader) | [Nodex and RSS template](examples/rss-reader) |
| [<img src="media/water-tracker.png" width="130" alt="Water Tracker example screen">](examples/water-tracker) | **Water Tracker** | [Load its JSON](https://uinodex.com/examples/try) and fill a Lottie glass | [Nodex](examples/water-tracker) |
| [<img src="media/parking-assistant.png" width="130" alt="Parking Assistant example screen">](examples/parking-assistant) | **Parking Assistant** | [Load its JSON](https://uinodex.com/examples/try) and run a parking meter | [Nodex](examples/parking-assistant) |
| [<img src="media/a2ui-basic-counter.png" width="130" alt="A2UI 1.0 Basic Counter example screen">](https://uinodex.com/examples/a2ui-basic-counter) | **A2UI 1.0 Basic Counter** | [Increment a counter](https://uinodex.com/examples/a2ui-basic-counter) | [Nodex and A2UI messages](examples/a2ui-basic-counter) |

Want to see your device or service here? [Suggest an example](https://github.com/ikon-x/uinodex-examples/issues/new?template=example-idea.md) or [contribute one](CONTRIBUTING.md). The [gallery](https://uinodex.com/examples) credits each author with a link to their GitHub profile.

## Test the A2UI 1.0 client

1. Open the [Basic Counter](https://uinodex.com/examples/a2ui-basic-counter) and select **Add one**. The rendered text changes from **Count: 0** to **Count: 1**. Select **Start over** to reset it.
2. Open [the A2UI message fixture](examples/a2ui-basic-counter/surface.a2ui.json) to inspect `createSurface`, `updateComponents` and `updateDataModel`. It uses the standard Basic Catalog. The [update fixture](examples/a2ui-basic-counter/increment.a2ui.json) shows the data-model change after one increment.
3. Download [the Nodex](examples/a2ui-basic-counter/nodex.json), change a label and load it into [Try your JSON](https://uinodex.com/examples/try). The Nodex wraps the A2UI surface and handles the Button event locally. To compare with another A2UI client, send that client the message fixtures.

The [Android app](https://play.google.com/store/apps/details?id=com.uinodex.app) renders A2UI with React Native components. The browser Player uses the same renderer and runtime via React Native Web.

## Connect your own services

Each `connection.*.json` is a Nodex connection requirement. Copy it under a connection ID in a Nodex's `connections` object, replace the reserved `.example` URL with your service, and reference that connection from a data source or action. The bundled demos use local sample data. Set up the resulting connection in the mobile app and enter credentials there when the service asks for them.

| Integration | Setup |
| --- | --- |
| [Home Assistant MCP](examples/home-assistant/connection.mcp.json) | Enable the [MCP Server integration](https://www.home-assistant.io/integrations/mcp_server/) and use the instance's `/api/mcp` URL. List tools to see what the instance exposes. |
| [Home Assistant REST](examples/home-assistant/connection.rest.json) | Use the instance's `/api` base URL. Call `get_states` to read entity states. |
| [Tasmota](examples/tasmota/connection.rest.json) | Use the device address on your Wi-Fi. Call `read_sensors` for the `Status 10` report. |
| [Shelly](examples/shelly/connection.rest.json) | Use the Gen2+ device address with the `/rpc` suffix. Call `get_status` for the status report. |
| [RSS or Atom](examples/rss-reader/connection.rss.json) | Use a public feed URL. Call `read_feed` to retrieve its items. |

## Build with an agent

Install the [UINodex Claude or Codex plugin](https://github.com/devburak/uinodex-plugins), or connect your agent to the [UINodex MCP server](https://uinodex.com/docs/mcp). Ask it to use `get_catalog` and `get_nodex_schema`, adapt an example, and call `validate_nodex` before testing the JSON in the Player. For MCP hosts that render interactive views, A2UI documents how to [run an A2UI renderer inside an MCP App](https://a2ui.org/guides/a2ui-in-mcp-apps/).

## Contribute

Add a Nodex, an A2UI fixture or a connection template. Start with the [example template](template), follow the [pull request guide](CONTRIBUTING.md), or [suggest an example](https://github.com/ikon-x/uinodex-examples/issues/new?template=example-idea.md). Reviewers can include merged examples in the next UINodex gallery update.

The examples, Nodex schema and validation scripts use the [MIT license](LICENSE). The checked-in catalog includes A2UI definitions from `@a2ui/web_core` 0.17.0 under the [Apache 2.0 license](schemas/A2UI-LICENSE). UINodex adds components and properties to those definitions.
