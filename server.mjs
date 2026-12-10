import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 8787);
const MAX_PLAYERS = 8;
const PROTOCOL = 'backroons-online-v1';
const rooms = new Map();
const clients = new Map();
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.mp4':'video/mp4', '.webm':'video/webm', '.ico':'image/x-icon' };

function safeName(value) { return String(value || 'Agente').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 18) || 'Agente'; }
function send(ws, message) { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message)); }
function broadcast(room, message, except) { for (const client of room.players.values()) if (client !== except) send(client.ws, message); }
function roomState(room) { return [...room.players.values()].map(p => ({ id:p.id, name:p.name, host:p.id === room.host, ready:p.ready })); }
function announce(room) { broadcast(room, { type:'lobby', room:room.code, host:room.host, players:roomState(room), started:room.started }); }
function removeClient(client) {
  if (!client.room) return;
  const room = client.room;
  const wasHost = room.host === client.id;
  room.players.delete(client.id); clients.delete(client.ws); client.room = null;
  if (wasHost) {
    for (const peer of room.players.values()) {
      send(peer.ws, { type:'host-left', message:'O host saiu. A sala foi encerrada para todos.' });
      peer.room = null; clients.delete(peer.ws); peer.ws.close(4001, 'host-left');
    }
    room.players.clear(); rooms.delete(room.code); return;
  }
  if (!room.players.size) rooms.delete(room.code); else announce(room);
}
function validPose(p) {
  return p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z) && Number.isFinite(p.yaw) && Number.isFinite(p.pitch) && Number.isFinite(p.lv) && p.x > -10000 && p.x < 10000 && p.z > -10000 && p.z < 10000;
}
function handle(ws, raw) {
  let msg; try { msg = JSON.parse(raw); } catch { return send(ws, { type:'error', message:'Mensagem inválida.' }); }
  const client = clients.get(ws);
  if (!client || !msg || typeof msg.type !== 'string') return;
  if (msg.type === 'join') {
    if (client.room) removeClient(client);
    const code = 'PUBLIC';
    let room = rooms.get(code);
    if (!room) { room = { code, host:null, started:false, players:new Map(), snapshot:null }; rooms.set(code, room); }
    if (room.players.size >= MAX_PLAYERS) return send(ws, { type:'error', message:'A sala pública está cheia.' });
    client.id = crypto.randomUUID(); client.name = safeName(msg.name); client.ready = false; client.room = room;
    room.players.set(client.id, client); if (!room.host) room.host = client.id;
    send(ws, { type:'joined', id:client.id, room:room.code, host:room.host, protocol:PROTOCOL, started:room.started, players:roomState(room) });
    if (room.snapshot) send(ws, { type:'snapshot', from:room.host, players:room.snapshot });
    announce(room); return;
  }
  if (!client.room) return send(ws, { type:'error', message:'Entre na sala antes de enviar comandos.' });
  const room = client.room;
  if (msg.type === 'ready') { client.ready = !!msg.value; announce(room); return; }
  if (msg.type === 'start') {
    if (client.id !== room.host) return send(ws, { type:'error', message:'Somente o host pode iniciar a partida.' });
    room.started = true; broadcast(room, { type:'started', by:client.id }); announce(room); return;
  }
  if (msg.type === 'snapshot') {
    if (client.id !== room.host || !Array.isArray(msg.players) || msg.players.length > MAX_PLAYERS) return;
    const clean = msg.players.filter(validPose).slice(0, MAX_PLAYERS).map(p => ({ id:String(p.id).slice(0, 64), x:p.x, y:p.y, z:p.z, yaw:p.yaw, pitch:p.pitch, fl:!!p.fl, cr:!!p.cr, lv:p.lv|0 }));
    room.snapshot = clean; broadcast(room, { type:'snapshot', from:client.id, players:clean }, ws); return;
  }
  if (msg.type === 'pose') {
    if (client.id === room.host || !validPose(msg.pose)) return;
    broadcast(room, { type:'pose', from:client.id, pose:{...msg.pose, id:client.id} }, ws); return;
  }
  if (msg.type === 'signal') {
    if (typeof msg.to !== 'string' || !msg.data || JSON.stringify(msg.data).length > 120000) return;
    const target = room.players.get(msg.to); if (target) send(target.ws, { type:'signal', from:client.id, data:msg.data }); return;
  }
  if (msg.type === 'chat') { const text=String(msg.text||'').trim().slice(0,240); if (text) broadcast(room, { type:'chat', from:client.id, name:client.name, text }); }
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') { res.writeHead(200, {'content-type':'application/json'}); return res.end(JSON.stringify({ ok:true, rooms:rooms.size, protocol:PROTOCOL })); }
  let path; try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400); return res.end('Bad request'); }
  path = normalize(path).replace(/^\.\.?[\\/]/, ''); if (path === '/') path = 'index.html';
  const file = join(ROOT, path); try { const st=statSync(file); if (!st.isFile()) throw new Error(); res.writeHead(200, {'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-cache'}); createReadStream(file).pipe(res); } catch { res.writeHead(404); res.end('Not found'); }
});
const wss = new WebSocketServer({ server, path:'/ws', maxPayload:256*1024 });
wss.on('connection', ws => { const client={ws,id:null,name:null,room:null,ready:false}; clients.set(ws,client); ws.on('message', data=>handle(ws,data.toString())); ws.on('close',()=>removeClient(client)); ws.on('error',()=>removeClient(client)); ws.on('pong',()=>{ws.alive=true}); ws.alive=true; send(ws,{type:'hello',protocol:PROTOCOL}); });
setInterval(()=>{ for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive=false; ws.ping(); } }, 30000);
server.listen(PORT, '0.0.0.0', ()=>console.log(`Backroons online em http://localhost:${PORT} (WS /ws)`));
