// Decode the embedded models, then start the game. GLB_FARMER and GLB_DOG are base64 strings
// written in by build.sh from assets/farmer.glb and assets/dog.glb (Quaternius, CC0); GLB_PROPS holds
// the small CC0 bush, rock, stump and log models from assets/props/.
(function () {
  const bytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const parse = b64 => new Promise((ok, bad) => new THREE.GLTFLoader().parse(bytes(b64), '', ok, bad));
  const fail = e => { const l = document.getElementById('load'); if (l) l.textContent = 'Could not load the models: ' + (e && e.message || e); console.error(e); };
  if (!window.THREE) return;
  const names = Object.keys(GLB_PROPS);
  Promise.all([parse(GLB_FARMER), parse(GLB_DOG), ...names.map(n => parse(GLB_PROPS[n]))]).then(([farmer, dog, ...ps]) => {
    const props = {}; names.forEach((n, i) => { props[n] = ps[i]; });
    __main({ farmer, dog, props });
  }).catch(fail);
})();
function __main(ASSETS)
