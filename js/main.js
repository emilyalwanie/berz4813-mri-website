'use strict';

const one = selector => document.querySelector(selector);
const menu = one('.menu');
const navigation = one('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  setMenu(!navigation.classList.contains('open'));
  if (navigation.classList.contains('open')) navigation.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const definitions = {
  'Axial': 'A horizontal slice through the body, like a view from above or below.',
  'BOLD': 'Blood-oxygen-level-dependent contrast. Changes in blood oxygenation affect the signal used for functional MRI.',
  'Coronal': 'A vertical slice that separates the front of the body from the back.',
  'Contrast agent': 'A substance used to make certain structures easier to distinguish on a scan.',
  'CT': 'Computed tomography. A scanner uses X-rays to create cross-sectional images.',
  'Deep learning': 'A form of artificial intelligence that learns patterns from examples. In MRI, it can help reconstruct images.',
  'DWI': 'Diffusion-weighted imaging. A technique sensitive to the movement of water molecules in tissue.',
  'fMRI': 'Functional magnetic resonance imaging. A technique that uses changes in blood flow and oxygenation to study brain activity.',
  'GBCA': 'Gadolinium-based contrast agent. An injected substance that changes the MRI signal in nearby tissues.',
  'Gradient': 'A controlled change in magnetic field strength across space. It helps locate signals within the body.',
  'k-space': 'The grid of spatial frequency measurements from which an MRI image is reconstructed.',
  'Larmor frequency': 'The rate at which a magnetic moment rotates around the main magnetic field.',
  'MRI': 'Magnetic resonance imaging. A way of making pictures of the body with magnetic fields and radio waves.',
  'RF': 'Radiofrequency. A pulse of radio waves excites nuclei so that a receiver can measure a signal.',
  'Sagittal': 'A vertical slice that separates the left and right sides of the body.',
  'SAR': 'Specific absorption rate. The rate at which tissue absorbs radiofrequency energy per unit mass.',
  'SDG 12': 'The United Nations goal for responsible consumption and production.',
  'SNR': 'Signal-to-noise ratio. A measure of the useful signal relative to background noise.',
  'T1 and T2': 'Time constants for recovery of longitudinal magnetisation and decay of transverse magnetisation, respectively.',
  'Tesla (T)': 'The unit used to describe the strength of the main magnetic field in an MRI scanner.',
  'Voxel': 'A small three-dimensional element of an image volume.'
};
const terms = one('#terms');
const search = terms.querySelector('input');
function filterTerms() {
  const list = terms.querySelector('dl');
  list.replaceChildren();
  const query = search.value.trim().toLowerCase();
  for (const [name, description] of Object.entries(definitions)) {
    if (!(name + ' ' + description).toLowerCase().includes(query)) continue;
    const title = document.createElement('dt');
    const detail = document.createElement('dd');
    title.textContent = name;
    detail.textContent = description;
    list.append(title, detail);
  }
  list.parentNode.scrollTop = 0;
  terms.querySelector('[role=status]').hidden = !!list.childElementCount;
}
search.addEventListener('input', filterTerms);
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    terms.close();
  }
});
one('[data-glossary]').addEventListener('click', () => {
  search.value = '';
  filterTerms();
  terms.showModal();
});
one('[data-close]').addEventListener('click', () => terms.close());
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

function paintRange(input) {
  const percent = (input.valueAsNumber - Number(input.min)) / (input.max - input.min) * 100;
  input.style.setProperty('--pct', percent + '%');
}

function initViewer() {
  const viewer = one('#viewer');
  const plane = one('#plane');
  const slider = one('#position');
  const image = one('#slice');
  const play = one('.play');
  const tour = one('#tour');
  const modal = one('#expanded');
  const expand = one('.expand');
  const views = {
    s: ['Sagittal', 'A', 'P', 'a side view. Move the slider from left to right through the brain.'],
    a: ['Axial', 'L', 'R', 'a horizontal view. Move the slider from the base towards the top of the brain.'],
    c: ['Coronal', 'L', 'R', 'a vertical view. Move the slider from the back towards the front of the brain.']
  };
  let timer;
  let direction = 1;
  function draw() {
    const [name, left, right, text] = views[plane.value];
    viewer.dataset.axis = plane.value;
    image.src = 'assets/scan/' + plane.value + slider.value + '.webp';
    image.alt = name + ' brain MRI template, slice ' + slider.value + ' of 61';
    one('#number').value = slider.value.padStart(2, '0');
    one('.left').textContent = left;
    one('.right').textContent = right;
    one('#explain').textContent = name + ' slices show ' + text;
    paintRange(slider);
  }
  function playback(start) {
    clearInterval(timer);
    timer = null;
    const label = start ? 'Pause scan' : 'Play scan';
    play.setAttribute('aria-label', label);
    play.title = label;
    play.classList.toggle('playing', start);
    tour.lastChild.textContent = ' ' + label;
    tour.querySelector('path').setAttribute('d', play.querySelector(start ? '.i-pause path' : '.i-play path').getAttribute('d'));
    if (start) {
      timer = setInterval(() => {
        if (!image.complete) return;
        if (slider.valueAsNumber === 61) direction = -1;
        if (slider.valueAsNumber === 1) direction = 1;
        slider.valueAsNumber += direction;
        draw();
      }, 125);
    }
  }
  play.addEventListener('click', () => playback(!timer));
  tour.addEventListener('click', () => {
    playback(!timer);
    if (timer && viewer.getBoundingClientRect().bottom > innerHeight)
      viewer.scrollIntoView({block:'center'});
  });
  slider.addEventListener('input', () => { playback(false); draw(); });
  plane.addEventListener('change', () => {
    playback(false);
    slider.value = plane.value === 's' ? 34 : 31;
    draw();
  });
  one('.reset').addEventListener('click', () => {
    plane.value = 's';
    plane.dispatchEvent(new Event('change'));
    direction = 1;
  });
  expand.addEventListener('click', () => {
    if (modal.open) return modal.close();
    one('.mount').style.height = viewer.offsetHeight + 'px';
    one('#large').append(viewer);
    expand.setAttribute('aria-label', 'Close viewer');
    modal.showModal();
    expand.focus();
  });
  modal.addEventListener('close', () => {
    playback(false);
    one('.mount').append(viewer);
    one('.mount').style.height = '';
    expand.setAttribute('aria-label', 'Expand viewer');
    expand.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) playback(false); });

  one('[data-glossary]').addEventListener('click', () => playback(false));
  draw();
}
if (one('#viewer')) initViewer();

function bindRange(id, update) {
  const input = one(id);
  if (!input) return;
  const refresh = () => { paintRange(input); update(input.valueAsNumber); };
  input.addEventListener('input', refresh);
  refresh();
}
bindRange('#field', value => {
  one('#tesla').value = value.toFixed(2) + ' T';
  one('#frequency').value = (value * 42.58).toFixed(2) + ' MHz';
});
bindRange('#exams', count => {
  one('#count').value = count;
  document.querySelectorAll('.compare').forEach(row => {
    const total = count * row.querySelector('meter').value;
    row.querySelector('output').value = total.toLocaleString('en', {maximumFractionDigits:1}) + ' kg';
  });
});
const anchors = [...document.querySelectorAll('aside a')];
if (anchors.length) {
  const markSection = () => {
    const active = anchors.filter(a => one(a.hash).getBoundingClientRect().top <= 105).pop() || anchors[0];
    anchors.forEach(a => a.classList.toggle('active', a === active));
  };
  addEventListener('scroll', markSection, {passive:true});
  markSection();
}

