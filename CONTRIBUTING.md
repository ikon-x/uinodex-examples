# Contribute an example

1. Fork this repository and copy `template/` to `examples/<slug>/`. Use a lowercase, hyphenated slug and set `nodex.json`'s `id` to match.
2. Give the Nodex a short description and keep its Player preview self-contained with sample data and local actions. If it demonstrates a real service, add a `connection.mcp.json`, `connection.rest.json` or `connection.rss.json` with a reserved `.example` host and no credentials.
3. In `example.json`, add your GitHub handle, one interaction with an expected result, the minimum Nodex format and the names of any connection files. The UINodex MCP `validate_nodex` tool reports the minimum as `appFormat.format`. The checked-in contract version is in [schemas/version.json](schemas/version.json).
4. With Node.js 24, run the same local checks as GitHub Actions.

   ```sh
   npm ci --ignore-scripts
   npm run check
   ```

5. Open [Try your JSON](https://uinodex.com/examples/try), choose your `nodex.json` and try the interaction. Submit a pull request with the expected result. For a new connection, include the service or device version and setup steps in the PR so a maintainer can verify them.

The CI check validates Nodex structure, component schemas, example metadata, connection presets and common credential patterns. The Player runs the same compiler and renderer validation as UINodex. After review, a maintainer imports the checked gallery data from a specific repository commit into the website.

By submitting a contribution, you agree to license it under this repository's [MIT license](LICENSE).
