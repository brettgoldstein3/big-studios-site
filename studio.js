'use strict';

// Left to right. Raster entries specify the pixel rectangle in marks.webp.
// Three vector wordmarks live inline so the center logo also works offline.
const marks = [
  ["Splash",6,6,499,204],
  ["Look up",736,6,393,252],
  ["Strut",2196,6,389,259],
  ["Flower",2926,6,614,217],
  ["Airship",3656,6,409,221],
  ["LEGO",6,420,521,290],
  ["Google",736,420,402,269],
  ["Friends",1466,420,494,161],
  ["Rough cut",2196,420,537,205],
  ["Balloon",2926,420,406,173],
  ["Tilt",3656,420,406,190],
  ["Bubble"],
  ["Pillow",6,834,396,159],
  ["Disc",736,834,255,260],
  ["Wide angle",1466,834,487,222],
  ["ABC",2196,834,368,382],
  ["Low sweep",3656,834,535,172],
  ["Editorial"],
  ["Gentleman",6,1248,397,229],
  ["Broadside",2926,834,406,167],
  ["Blackletter",736,1248,377,189],
  ["Track lines",1466,1248,453,169],
  ["Fisheye",2196,1248,552,202],
  ["Lens"],
  ["Puff",2926,1248,451,176],
  ["Capsule",3656,1248,477,164],
  ["Pinch",6,1662,444,160],
  ["Turbo",736,1662,472,151],
  ["Scan lines",1466,1662,485,154],
  ["CNN",2196,1662,505,261],
  ["Pixel",2926,1662,507,112],
  ["Worldwide",3656,1662,421,276],
  ["Greyhound",6,2076,438,223],
  ["Cobalt",736,2076,718,225],
  ["Wireframe",1466,2076,542,234],
  ["Star",2196,2076,623,258],
  ["Candy",2926,2076,471,185],
  ["Mercury",3656,2076,469,166]
];
const width = 4380, height = 2484;
const control = document.querySelector('.control');
const stage = document.querySelector('#reel');
const vectors = new Map([...stage.querySelectorAll('svg')].map(el => [el.dataset.mark, el]));
const reel = marks.map(([name, x, y, w, h]) => {
  if (vectors.has(name)) return vectors.get(name);
  const el = document.createElement('span');
  el.className = 'art';
  Object.assign(el.style, {
    width: Math.min(94, 45 * w / h) + '%',
    aspectRatio: w + '/' + h,
    backgroundImage: 'url("./marks.webp")',
    backgroundSize: 100 * width / w + '% ' + 100 * height / h + '%',
    backgroundPosition: 100 * x / (width - w) + '% ' + 100 * y / (height - h) + '%'
});
return el;
});
stage.replaceChildren(...reel);

const sheet = new Image();
sheet.src = './marks.webp';
// Keep the inline Editorial mark visible on slow or interrupted connections.
let ready = false;
let current = marks.findIndex(([name]) => name === "Editorial");
let pending = Math.floor(marks.length / 2);
function activate() {
ready = true;
seek(pending);
}
sheet.decode().then(activate, () => {
if (sheet.naturalWidth) activate();
});

function seek(index) {
  pending = Math.max(0, Math.min(marks.length - 1, index));
  if (!ready || pending === current) return;
  reel[current].classList.remove('on');
  current = pending;
  reel[current].classList.add('on');
  control.setAttribute('aria-valuenow', String(current + 1));
  control.setAttribute('aria-valuetext', marks[current][0] + ' · ' + (current + 1) + ' of ' + marks.length);
}
let x=null;
function position(clientX) {
  x=clientX;
  seek(Math.floor(x*marks.length/Math.max(1,document.documentElement.clientWidth)));
}
function onPointer(e) {
  if(!e.isPrimary||e.ctrlKey||e.metaKey)return;
  if(e.type==='pointermove'&&e.clientX===x)return;
  position(e.clientX);
}
window.addEventListener('pointermove',onPointer,{passive:true});
window.addEventListener('pointerdown',onPointer,{passive:true});
window.addEventListener('resize',()=>{if(x!==null)position(x)});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const dest={ArrowRight:pending+1,ArrowLeft:pending-1,Home:0,End:marks.length-1};
  if(!Object.hasOwn(dest,e.key))return;
  e.preventDefault();
  x=null;
  seek(dest[e.key]);
});
