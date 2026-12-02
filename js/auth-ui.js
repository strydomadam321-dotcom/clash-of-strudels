// Account screens. 'landing' = first visit (guest allowed), 'gate' = shown after the practice raids (account required).
// Sign-in itself happens on the server (/auth/google/start, /auth/neon/start); nothing here reads or stores a password.
export const AUTH_NOTICE='Sign-in is not available right now. You can keep playing as a guest.';
export const AUTH_ERRORS={cancelled:'Sign-in was cancelled.',unavailable:'That sign-in is not available right now.',failed:'Sign-in failed. Please try again.',disabled:'This account is not available.',expired:'That sign-in link expired. Please try again.',busy:'Too many attempts. Please wait a few minutes.'};
const google='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.500 14.500 0 0 1 9.500 24c0-1.600.3-3.200.8-4.700l-7.900-6.100A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';
const crest='<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 14 32 6l20 8v20c0 12-20 24-20 24S12 46 12 34Z" fill="#294b58" stroke="#d4b478" stroke-width="2"/><path d="M21 39V25h5v5h5V20h5v10h5v-5h4v14H21Z" fill="#e8d0a0"/><path d="M29 39v-7h6v7" stroke="#294b58" stroke-width="2"/></svg>';
export function authMarkup(mode='landing',notice='',providers={}){
  const gate=mode==='gate',link=mode==='link';
  const heading=link?'Log in to keep your village':gate?'Create an account to continue':'Welcome to Clash of Strudels';
  const sub=link?'The village you are playing now will be linked to the account you log in with.':gate?'You have cleared every practice raid. An account saves your village and lets you raid other players.':'Sign in to save your village online, or play as a guest.';
  const dis=k=>providers[k]===false?' disabled':'';
  return `<div class="guide-backdrop auth-backdrop"><section class="auth-card" role="dialog" aria-modal="true" aria-label="Sign in">
    <div class="auth-crest">${crest}</div><h2 class="auth-wordmark">Clash of Strudels</h2><p class="auth-sub"><strong>${heading}</strong><br>${sub}</p>
    <button type="button" class="auth-provider google" data-auth-provider="google"${dis('google')}>${google}<span>Continue with Google</span></button>
    <button type="button" class="auth-provider neon" data-auth-provider="neon"${dis('neon')}><b>NEON AI</b><span>Continue with Neon AI</span></button>
    <p class="auth-notice" role="status" aria-live="polite">${notice}</p>
    ${link?'<button type="button" class="auth-link" data-auth-back>Back to my village</button>':gate?'<button type="button" class="auth-link" data-auth-offline>Continue offline for now (temporary)</button>':'<button type="button" class="auth-link" data-auth-guest>Continue as guest</button><p class="auth-fine">Guests can play the tutorial and the practice raids. An account is required afterwards to raid other players.</p>'}
  </section></div>`;
}
