import {CONFIG} from './config.js';
// Transport API: host(code), join(code), send(connection,message), close().
// A relay transport can implement the same interface in a later version.
export class PeerTransport {
  constructor(events={}){this.events=events;this.peer=null;this.closed=false;this.reconnectTimer=null;}
  init(id){
    if(!globalThis.Peer) throw Error('PeerJS failed to load. Check your internet connection and reload.');
    this.peer=id?new globalThis.Peer(id,CONFIG.peerOptions):new globalThis.Peer(CONFIG.peerOptions);
    const peer=this.peer;
    peer.on('open',()=>{if(!this.closed)this.events.ready?.();});
    peer.on('connection',conn=>{if(this.closed)conn.close();else this.wire(conn);});
    peer.on('error',err=>{if(!this.closed)this.events.error?.(err);});
    peer.on('disconnected',()=>{if(this.closed)return;this.events.status?.('SIGNALING OFFLINE');clearTimeout(this.reconnectTimer);this.reconnectTimer=setTimeout(()=>{if(!this.closed&&!peer.destroyed&&peer.disconnected){try{peer.reconnect();}catch(err){this.events.error?.(err);}}},1800);});
  }
  host(code){this.init(CONFIG.prefix+code);}
  join(code){this.target=CONFIG.prefix+code;this.init();}
  connect(){const conn=this.peer.connect(this.target,{serialization:'json',reliable:true});this.wire(conn);return conn;}
  wire(conn){conn.on('open',()=>this.events.open?.(conn));conn.on('data',data=>this.events.message?.(conn,data));conn.on('close',()=>this.events.close?.(conn));conn.on('error',err=>{this.events.connectionError?.(conn,err);});}
  send(conn,message){if(!conn?.open)return false;try{conn.send(message);return true;}catch{return false;}}
  close(){this.closed=true;clearTimeout(this.reconnectTimer);this.peer?.destroy();}
}
