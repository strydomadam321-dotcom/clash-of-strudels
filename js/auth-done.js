// Last page of a pop-up sign-in: tell the game window how it went, then close.
const error=new URLSearchParams(location.search).get('error');
try{new BroadcastChannel('cos-signin').postMessage(error?{error}:{ok:true});}catch{}
document.getElementById('message').textContent=error?'Sign-in did not finish. Close this window and try again.':'Signed in. You can close this window.';
setTimeout(()=>window.close(),250);
