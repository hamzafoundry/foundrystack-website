import type { AgentShape } from './AgentGlyph';

/** The FoundryStack icon family: the crew's four shapes, as shown in the About section. */
export const SERVICE_LAYERS: { id: string; shape: AgentShape }[] = [
  { id: 'ai-automation', shape: 'orbit' },
  { id: 'web-apps', shape: 'window' },
  { id: 'custom-systems', shape: 'hex' },
  { id: 'cloud-integrations', shape: 'diamond' },
];
