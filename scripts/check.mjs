import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const root = new URL('../', import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const nodexSchema = await read('schemas/nodex.schema.json');
// The catalog includes draft-04 numeric bounds. Ajv checks the normalized draft-07 form.
const catalog = JSON.parse(await readFile(new URL('schemas/catalog.json', root), 'utf8'), (_, value) => {
  if (value && typeof value === 'object') {
    for (const [exclusive, inclusive] of [['exclusiveMinimum', 'minimum'], ['exclusiveMaximum', 'maximum']]) {
      if (typeof value[exclusive] !== 'boolean') continue;
      if (value[exclusive] && typeof value[inclusive] === 'number') {
        value[exclusive] = value[inclusive];
        delete value[inclusive];
      } else {
        delete value[exclusive];
      }
    }
  }
  return value;
});
const { nodexFormat } = await read('schemas/version.json');
const basicCatalog = 'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json';
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const handle = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const connectionFile = /^connection\.(?:mcp|rest|rss)(?:-[a-z0-9-]+)?\.json$/;
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const checkNodex = ajv.compile(nodexSchema);
const checkConnection = ajv.compile(
  nodexSchema.definitions.Nodex.properties.connections.additionalProperties,
);
const componentSchemas = new Map();
const secretPattern = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|uinodex_pat_|sk-(?:proj-|ant-)?)[\w-]{20,}|\bAIza[\w-]{35}\b|\bBearer\s+[\w.~+/-]{20,}|:\/\/[^\s/:@]+:[^\s/@]+@/i;
const secretKey = /^(?:password|passwd|secret|client_?secret|api_?key|access_?token|refresh_?token|private_?key|authorization|x-api-key)$/i;

function scan(value, filename) {
  if (typeof value === 'string') {
    assert(!secretPattern.test(value), filename + ' contains a potential credential');
  } else if (value && typeof value === 'object') {
    for (const [key, field] of Object.entries(value)) {
      assert(!(secretKey.test(key) && typeof field === 'string' && field.length), filename + ' contains a credential field');
      scan(field, filename);
    }
  }
}

function checkSchema(validate, value, label) {
  assert(validate(value), label + ' ' + ajv.errorsText(validate.errors));
}

function checkComponents(components, label) {
  const ids = new Set();
  for (const component of components) {
    assert(!ids.has(component.id), label + ' has a duplicate component id');
    ids.add(component.id);
    if (component.component === 'UiNode') continue;
    const schema = Object.hasOwn(catalog.components, component.component) && catalog.components[component.component];
    assert(schema, label + ' has an unknown component');
    if (!componentSchemas.has(component.component)) {
      componentSchemas.set(component.component, ajv.compile({ ...schema, components: catalog.components, functions: catalog.functions, $defs: catalog.$defs }));
    }
    checkSchema(componentSchemas.get(component.component), component, label + ' / ' + component.id);
  }
}

const entries = await readdir(new URL('examples/', root), { withFileTypes: true });
assert(entries.length > 0, 'add at least one example');
const gallery = [];
for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
  const id = entry.name;
  assert(entry.isDirectory() && slug.test(id), 'example folders must be lowercase slugs');
  const dir = 'examples/' + id + '/';
  const files = await readdir(new URL(dir, root), { withFileTypes: true });
  const documents = new Map();
  for (const file of files) {
    assert(file.isFile() && file.name.endsWith('.json'), dir + ' accepts JSON files only');
    const value = await read(dir + file.name);
    scan(value, dir + file.name);
    documents.set(file.name, value);
  }

  const nodex = documents.get('nodex.json');
  const meta = documents.get('example.json');
  checkSchema(checkNodex, nodex, dir + 'nodex.json');
  assert(nodex.id === id, dir + 'nodex.id must equal the folder name');
  assert(nodex.description?.trim(), dir + 'a short description is required');
  assert(Object.hasOwn(nodex.screens, nodex.start), dir + 'start must name a screen');
  assert(Object.keys(nodex.connections ?? {}).length === 0, dir + 'Player demos must use local sample data');
  assert(meta && handle.test(meta.author ?? ''), dir + 'a GitHub author handle is required');
  assert(typeof meta.tryIt === 'string' && meta.tryIt.trim().length > 0 && meta.tryIt.length <= 280, dir + 'tryIt must describe a short manual test');
  assert(Number.isInteger(meta.minNodexFormat) && meta.minNodexFormat >= 1 && meta.minNodexFormat <= nodexFormat, dir + 'unsupported Nodex format');
  assert(Array.isArray(meta.connections) && new Set(meta.connections).size === meta.connections.length, dir + 'list unique connection filenames');

  for (const [name, screen] of Object.entries(nodex.screens)) {
    assert([basicCatalog, catalog.catalogId].includes(screen.surface.catalogId), dir + name + ' uses an unsupported catalog');
    checkComponents(screen.surface.components, dir + name);
  }
  for (const [name, node] of Object.entries(nodex.uiNodes ?? {})) {
    checkComponents(node.components, dir + name);
  }
  assert.deepEqual([...meta.connections].sort(), [...documents.keys()].filter((name) => connectionFile.test(name)).sort(), dir + 'list every connection template');
  for (const filename of meta.connections) {
    const connection = documents.get(filename);
    checkSchema(checkConnection, connection, dir + filename);
    assert(connection?.preset?.kind === connection?.kind, dir + filename + ' preset kind must match');
    const endpoint = new URL(connection.preset.url ?? connection.preset.baseUrl);
    assert(endpoint.hostname.endsWith('.example') && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash,
      dir + filename + ' must use a credential-free .example host');
  }
  for (const [filename, messages] of documents) {
    if (!filename.endsWith('.a2ui.json')) continue;
    assert(Array.isArray(messages) && messages.length && messages.every((message) => message?.version === '1.0'),
      dir + filename + ' needs versioned A2UI 1.0 messages');
  }
  gallery.push({ nodex, author: meta.author, tryIt: meta.tryIt, minNodexFormat: meta.minNodexFormat });
}

if (process.argv.includes('--gallery')) {
  console.log(JSON.stringify(gallery, null, 2));
} else {
  console.log('Validated ' + gallery.length + ' Nodex examples and their connection templates.');
}
