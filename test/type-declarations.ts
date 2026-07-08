import jsonpatch, {
    applyPatch,
    applyOperation,
    getValueByPointer,
    compare,
    observe,
    generate,
    unobserve,
    validate,
    escapePathComponent,
    unescapePathComponent,
    deepClone,
    Operation,
    AddOperation,
    Observer,
    PatchResult,
} from '../dist/index';

interface Doc {
    firstName: string;
    books: string[];
}

const doc: Doc = { firstName: 'Albert', books: ['Relativity'] };

const patch: Operation[] = [
    { op: 'replace', path: '/firstName', value: 'Joachim' } as AddOperation<string> | Operation,
];

const result: PatchResult<Doc> = applyPatch(doc, patch);
const nd: Doc = result.newDocument;

const single = applyOperation(doc, { op: 'add', path: '/books/-', value: 'Gravity' });
const ndSingle: Doc = single.newDocument;

const value: unknown = getValueByPointer(doc, '/firstName');

const diff: Operation[] = compare({ a: 1 }, { a: 2 });
const invertible: Operation[] = compare({ a: 1 }, { a: 2 }, true);

const observer: Observer<Doc> = observe(doc);
const generated: Operation[] = generate(observer);
const generatedInv: Operation[] = generate(observer, true);
unobserve(doc, observer);

const err = validate(patch);

const esc: string = escapePathComponent('a/b');
const unesc: string = unescapePathComponent('a~1b');
const cloned: Doc = deepClone(doc);

const viaDefault: PatchResult<Doc> = jsonpatch.applyPatch(doc, patch);

void nd;
void ndSingle;
void value;
void diff;
void invertible;
void generated;
void generatedInv;
void err;
void esc;
void unesc;
void cloned;
void viaDefault;
