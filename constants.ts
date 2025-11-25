import { ServerNode } from './types';

// Mock Servers matching typical VPS locations
export const SERVERS: ServerNode[] = [
  { id: 'nl-ams-1', city: 'Amsterdam', country: 'Netherlands', countryCode: 'NL', lat: 52.3676, lng: 4.9041, status: 'online', type: 'standard' },
  { id: 'de-fra-1', city: 'Frankfurt', country: 'Germany', countryCode: 'DE', lat: 50.1109, lng: 8.6821, status: 'online', type: 'standard' },
  { id: 'us-nyc-1', city: 'New York', country: 'USA', countryCode: 'US', lat: 40.7128, lng: -74.0060, status: 'online', type: 'premium' },
  { id: 'tr-ist-1', city: 'Istanbul', country: 'Turkey', countryCode: 'TR', lat: 41.0082, lng: 28.9784, status: 'online', type: 'standard' },
  { id: 'fi-hel-1', city: 'Helsinki', country: 'Finland', countryCode: 'FI', lat: 60.1699, lng: 24.9384, status: 'online', type: 'standard' },
];

export const SYSTEM_INSTRUCTION = `
You are NexusGuard AI, a support assistant for a VLESS/Reality VPN service.
Your goal is to help users configure their clients (v2rayNG, Shadowrocket, Hiddify).
1. If a user cannot connect, ask if they have copied the VLESS key correctly.
2. If they are in Russia/Iran/China, recommend using the 'Reality' protocol server locations.
3. Explain that this web dashboard generates the KEY, but they need an app like 'Hiddify' or 'v2rayNG' to actually connect.
`;
