export * from './core.js';
export * from './duplex.js';
export {
    PatchError as JsonPatchError,
    _deepClone as deepClone,
    escapePathComponent,
    unescapePathComponent
} from './helpers.js';


/**
 * Default export for backwards compat
 */

import * as core from './core.js';
import * as duplex from './duplex.js';
import {
    PatchError as JsonPatchError,
    _deepClone as deepClone,
    escapePathComponent,
    unescapePathComponent
} from './helpers.js';

export default {
    ...core,
    ...duplex,
    JsonPatchError,
    deepClone,
    escapePathComponent,
    unescapePathComponent
}
