// Decode the embedded models, then start the game. GLB_FARMER and GLB_DOG are base64 strings
// written in by build.sh from assets/farmer.glb and assets/dog.glb (Quaternius, CC0).
(function () {
  const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const parse = b64 => new Promise((ok, bad) => new THREE.GLTFLoader().parse(bytes(b64), '', ok, bad));
  const fail = e => { const l = document.getElementById('load'); if (l) l.textContent = 'Could not load the models: ' + (e && e.message || e); console.error(e); };
  if (!window.THREE) return;
  Promise.all([parse(GLB_FARMER), parse(GLB_DOG)]).then(([farmer, dog]) => {
    __main({ farmer, dog });
  }).catch(fail);
})();
function __main(ASSETS)
