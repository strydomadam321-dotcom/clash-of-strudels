// Account screens. 'landing' = first visit, 'gate' = offered once after the practice raids. Both allow playing as a guest; raiding players needs an account.
// Sign-in itself happens on the server (/auth/google/start, /auth/neon/start); nothing here reads or stores a password.
export const AUTH_NOTICE='Sign-in is not available right now. You can keep playing as a guest.';
export const AUTH_ERRORS={cancelled:'Sign-in was cancelled.',unavailable:'That sign-in is not available right now.',failed:'Sign-in failed. Please try again.',disabled:'This account is not available.',expired:'That sign-in link expired. Please try again.',busy:'Too many attempts. Please wait a few minutes.'};
const google='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.500 14.500 0 0 1 9.500 24c0-1.600.3-3.200.8-4.700l-7.900-6.100A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';
const crest='<img src="assets/logo-180.png" alt="">';
export function authMarkup(mode='landing',notice='',providers={}){
  const gate=mode==='gate',link=mode==='link';
  const heading=link?'Sign in or sign up':gate?'Player raids need an account':'Welcome to Clash of Strudels';
  const sub=link?'The village you are playing now will be linked to the account you log in with.':gate?'You have cleared every practice raid. Sign in or sign up to raid other players and save your village online, or keep playing as a guest.':'Sign in to save your village online, or play as a guest.';
  const dis=k=>providers[k]===false?' disabled':'';
  return `<div class="guide-backdrop auth-backdrop"><section class="auth-card" role="dialog" aria-modal="true" aria-label="Sign in">
    <div class="auth-crest">${crest}</div><h2 class="auth-wordmark">Clash of Strudels</h2><p class="auth-sub"><strong>${heading}</strong><br>${sub}</p>
    <button type="button" class="auth-provider google" data-auth-provider="google"${dis('google')}>${google}<span>Continue with Google</span></button>
    <button type="button" class="auth-provider neon" data-auth-provider="neon"${dis('neon')}><b>NEON AI</b><span>Continue with Neon AI</span></button>
    <p class="auth-notice" role="status" aria-live="polite">${notice}</p>
    ${link?'<button type="button" class="auth-link" data-auth-back>Back to my village</button>':gate?'<button type="button" class="auth-link" data-auth-guest>Continue as guest</button><p class="auth-fine">Raid players stays chained until you sign in.</p>':'<button type="button" class="auth-link" data-auth-guest>Continue as guest</button><p class="auth-fine">Guests can play the tutorial and the practice raids. An account is required afterwards to raid other players.</p>'}
  </section></div>`;
}
