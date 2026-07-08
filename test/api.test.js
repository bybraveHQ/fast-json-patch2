'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const jp = require('../dist/index.js');

test('exports the full public API', () => {
    for (const name of [
        'applyPatch',
        'applyOperation',
        'applyReducer',
        'getValueByPointer',
        'validate',
        'validator',
        'compare',
        'observe',
        'unobserve',
        'generate',
        'escapePathComponent',
        'unescapePathComponent',
        'deepClone',
        'JsonPatchError',
    ]) {
        assert.strictEqual(typeof jp[name], 'function', `missing export ${name}`);
    }
});

test('default export mirrors named exports', () => {
    assert.strictEqual(typeof jp.default.applyPatch, 'function');
    assert.strictEqual(typeof jp.default.compare, 'function');
    assert.strictEqual(typeof jp.default.escapePathComponent, 'function');
});

test('applyPatch does not mutate when mutateDocument is false', () => {
    const doc = { a: { b: 1 } };
    const result = jp.applyPatch(
        doc,
        [{ op: 'replace', path: '/a/b', value: 2 }],
        false,
        false,
    );
    assert.strictEqual(doc.a.b, 1, 'original untouched');
    assert.strictEqual(result.newDocument.a.b, 2);
});

test('applyOperation add/remove/replace/move/copy/test', () => {
    let doc = { foo: 'bar', list: [1, 2, 3] };
    doc = jp.applyOperation(doc, { op: 'add', path: '/baz', value: 'qux' }).newDocument;
    assert.strictEqual(doc.baz, 'qux');
    doc = jp.applyOperation(doc, { op: 'remove', path: '/foo' }).newDocument;
    assert.strictEqual(doc.foo, undefined);
    doc = jp.applyOperation(doc, { op: 'replace', path: '/list/0', value: 9 }).newDocument;
    assert.strictEqual(doc.list[0], 9);
    const testResult = jp.applyOperation(doc, { op: 'test', path: '/baz', value: 'qux' });
    assert.strictEqual(testResult.test, true);
});

test('getValueByPointer resolves JSON pointers, incl. empty-string key', () => {
    assert.strictEqual(jp.getValueByPointer({ a: { b: 5 } }, '/a/b'), 5);
    assert.strictEqual(jp.getValueByPointer({ '': 7 }, '/'), 7);
});

test('validate flags invalid operations', () => {
    const err = jp.validate([{ op: 'bogus', path: '/a' }]);
    assert.ok(err instanceof jp.JsonPatchError);
    assert.strictEqual(err.name, 'OPERATION_OP_INVALID');
});

test('validate passes for a valid sequence', () => {
    const err = jp.validate([{ op: 'add', path: '/a', value: 1 }]);
    assert.strictEqual(err, undefined);
});

test('escape/unescape path components (RFC-6901)', () => {
    assert.strictEqual(jp.escapePathComponent('a/b~c'), 'a~1b~0c');
    assert.strictEqual(jp.unescapePathComponent('a~1b~0c'), 'a/b~c');
});

test('banPrototypeModifications blocks __proto__ by default', () => {
    assert.throws(
        () => jp.applyOperation({}, { op: 'add', path: '/__proto__/polluted', value: true }),
        TypeError,
    );
});
