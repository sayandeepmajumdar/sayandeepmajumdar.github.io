import{c as a}from"./createLucideIcon.Ihhq9E5j.js";/**
 * @license lucide-react v1.46.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r={name:"external-link",size:24,node:[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]};r.node;const u=a(r);/**
 * @license lucide-react v1.46.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i={name:"refresh-cw",size:24,node:[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]};i.node;const h=a(i),s="toolbox:favorites",c="toolbox:recent_tools";function f(){if(typeof window>"u")return[];try{const e=localStorage.getItem(s);return e?JSON.parse(e):[]}catch{return[]}}function p(e){if(typeof window>"u")return!1;try{const t=f(),n=t.indexOf(e);let o=!1;return n>=0?(t.splice(n,1),o=!1):(t.unshift(e),o=!0),localStorage.setItem(s,JSON.stringify(t)),window.dispatchEvent(new CustomEvent("toolbox:favorites-updated",{detail:t})),o}catch{return!1}}function d(){if(typeof window>"u")return[];try{const e=localStorage.getItem(c);return e?JSON.parse(e):[]}catch{return[]}}function w(e){if(!(typeof window>"u"))try{let t=d();t=t.filter(n=>n!==e),t.unshift(e),t.length>10&&(t=t.slice(0,10)),localStorage.setItem(c,JSON.stringify(t)),window.dispatchEvent(new CustomEvent("toolbox:recents-updated",{detail:t}))}catch{}}function y(e){return e==="mathlify"?"/mathlify/index.html":e==="resume"?"/resume/index.html":`/tools/${e}/index.html`}export{u as E,h as R,f as a,d as b,y as g,w as r,p as t};
