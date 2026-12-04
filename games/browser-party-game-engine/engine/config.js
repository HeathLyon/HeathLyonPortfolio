// Change peerOptions to use your own PeerServer or ICE/TURN infrastructure.
// Never commit long-lived private TURN credentials into a public website.
export const CONFIG = {
  protocol: 2, prefix: 'heathfpv-bpge-v2-', maxPlayers: 12,
  handshakeMs: 12000, connectMs: 15000,
  peerOptions: { debug: 0 }, // PeerJS Cloud default signaling / default ICE config
};
export function roomCode(){ const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%alphabet.length]).join(''); }
export function normalizeCode(code){return String(code).trim().toUpperCase().replace(/[^A-Z0-9]/g,'');}
export function token(){return Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');}
