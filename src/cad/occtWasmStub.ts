import type { KernelCapabilities } from './types';

/**
 * Architectural stub describing how the future Open CASCADE Technology (OCCT)
 * WebAssembly kernel and/or Python FastAPI remote CAD service plug into
 * the exact same `CadKernelAdapter` interface used by the workspace today.
 *
 * This module intentionally does NOT fake B-Rep solids or STEP export.
 * When `occt-wasm` is compiled with Emscripten and loaded from `/wasm/`,
 * implement `CadKernelAdapter` against the `TopoDS_Shape` API here.
 */

export const OCCT_WASM_TARGET_CAPABILITIES: KernelCapabilities = {
  engineId: 'occt-wasm',
  displayName: 'Open CASCADE Technology (WASM Target)',
  version: 'planned',
  isExactBrep: true,
  supportsStepExchange: true,
  supportsIgesExchange: true,
  supportsStlExchange: true,
  supportsObjExchange: true,
  supportsGltfExchange: true,
  supportsExactBooleans: true,
  supportsFilletChamfer: true,
  statusLabel: 'Not loaded (adapter interface ready)',
  disclaimer:
    'Target architecture only. KRONIUM CAD v0.1 currently runs the Preview Three.js Mesh Kernel while OCCT WASM compilation is pending.',
};

export interface OcctExchangeEndpointConfig {
  baseUrl: string;
  timeoutMs: number;
  supportsStep: boolean;
  supportsIges: boolean;
}

export const DEFAULT_OCCT_BACKEND_CONFIG: OcctExchangeEndpointConfig = {
  baseUrl: '/api/cad/v1',
  timeoutMs: 30000,
  supportsStep: true,
  supportsIges: true,
};
