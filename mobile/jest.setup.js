// react-aria (pulled in by Gluestack) probes window.screen at import time under NODE_ENV=test;
// the React Native jest environment does not define it.
if (typeof window !== 'undefined' && !window.screen) {
  window.screen = {};
}
