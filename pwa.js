let promptEvent=null;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault(); promptEvent=event;
});
window.addEventListener('appinstalled',()=>{promptEvent=null;});
if('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
export async function requestInstall() {
  if(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return 'installed';
  if(!promptEvent) return 'instructions';
  const event=promptEvent; promptEvent=null;
  try { await event.prompt(); await event.userChoice; return 'prompted'; }
  catch { return 'instructions'; }
}
