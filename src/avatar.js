async function start() {
  const host = document.querySelector('#avatar');
  const fallback = document.querySelector('#fallback');
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 30);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;

  scene.add(new T.HemisphereLight(0xffeee0, 0x77798a, 2));
  const keyLight = new T.DirectionalLight(0xffe6d3, 2.4);
  keyLight.position.set(-3, 5, 5);
  scene.add(keyLight);
  const rimLight = new T.DirectionalLight(0xffa773, 1.5);
  rimLight.position.set(3, 3, -4);
  scene.add(rimLight);

  const finish = (color, roughness = 0.72) => new T.MeshStandardMaterial({ color, roughness });
  const skin = finish(0xd9a17f);
  const hair = finish(0x9b482b, 0.48);
  const copper = finish(0xd27842, 0.52);
  const blouse = finish(0xf0e9dd, 0.86);
  const vest = finish(0x252832, 0.75);
  const trousers = finish(0x202127, 0.82);
  const shoes = finish(0x111216, 0.42);
  const eye = new T.MeshPhysicalMaterial({ color: 0x080608, roughness: 0.2, clearcoat: 0.65 });
  const glint = new T.MeshBasicMaterial({ color: 0xfff6e8, toneMapped: false });
  const sphere = new T.SphereGeometry(1, 24, 18);

  function oval(parent, material, x, y, z, width, height, depth, angle = 0) {
    const piece = new T.Mesh(sphere, material);
    piece.position.set(x, y, z);
    piece.scale.set(width, height, depth);
    piece.rotation.z = angle;
    parent.add(piece);
    return piece;
  }

  const figure = new T.Group();
  const body = new T.Group();
  figure.add(body);
  scene.add(figure);

  for (const side of [-1, 1]) {
    oval(body, shoes, side * 0.22, 0.12, 0.14, 0.22, 0.12, 0.34);
    oval(body, trousers, side * 0.21, 0.72, 0, 0.19, 0.68, 0.2);
    oval(body, blouse, side * 0.48, 1.7, 0, 0.15, 0.44, 0.17, -side * 0.22);
    oval(body, skin, side * 0.57, 1.34, 0.04, 0.11, 0.14, 0.12);
  }
  oval(body, blouse, 0, 1.68, 0, 0.47, 0.61, 0.29);
  oval(body, vest, 0, 1.68, 0.23, 0.34, 0.52, 0.14);
  for (const y of [1.52, 1.68, 1.84]) oval(body, copper, 0, y, 0.37, 0.018, 0.018, 0.01);
  oval(body, skin, 0, 2.22, 0, 0.16, 0.2, 0.16);

  const head = new T.Group();
  head.position.y = 2.88;
  body.add(head);
  oval(head, hair, 0, 0.08, -0.1, 0.78, 0.88, 0.52);
  oval(head, skin, 0, -0.03, 0.12, 0.64, 0.73, 0.43);
  oval(head, hair, 0, 0.48, -0.02, 0.82, 0.48, 0.53);
  oval(head, copper, -0.2, 0.4, 0.39, 0.36, 0.12, 0.13, -0.15);
  oval(head, hair, 0.15, 0.43, 0.4, 0.25, 0.09, 0.1, 0.1);
  for (const side of [-1, 1]) {
    oval(head, hair, side * 0.58, -0.28, 0.04, 0.2, 0.66, 0.31, side * 0.08);
    oval(head, copper, side * 0.66, -0.32, 0.12, 0.065, 0.46, 0.11, side * 0.1);
  }

  const eyes = [];
  for (const side of [-1, 1]) {
    const center = side * 0.235;
    const gaze = new T.Group();
    gaze.position.set(center, 0.06, 0.51);
    head.add(gaze);
    oval(gaze, eye, 0, 0, 0, 0.135, 0.16, 0.075);
    oval(gaze, glint, -0.04, 0.052, 0.067, 0.025, 0.032, 0.009);
    oval(head, hair, center, 0.27, 0.47, 0.15, 0.035, 0.04, -side * 0.08);
    eyes.push({ gaze, center });
  }
  oval(head, skin, 0, -0.17, 0.52, 0.055, 0.07, 0.07);
  oval(head, finish(0xd88776), -0.43, -0.22, 0.46, 0.1, 0.045, 0.025);
  oval(head, finish(0xd88776), 0.43, -0.22, 0.46, 0.1, 0.045, 0.025);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = new T.Vector2();
  const gazeTarget = new T.Vector2();
  let visible = true;
  let contextLost = false;
  let frame = 0;
  let lastFrame = 0;

  function render() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || contextLost) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 2.34, Math.max(8.2, 5.2 / camera.aspect));
    camera.lookAt(0, 2.05, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function pose(time) {
    body.position.y = Math.sin(time * 0.0014) * 0.022;
    body.rotation.z = Math.sin(time * 0.0008) * 0.012;
    head.rotation.y = gazeTarget.x * 0.06;
    head.rotation.z = -gazeTarget.x * 0.018;
    for (const { gaze, center } of eyes) {
      gaze.position.x = center + gazeTarget.x * 0.025;
      gaze.position.y = 0.06 - gazeTarget.y * 0.02;
      gaze.rotation.y = gazeTarget.x * 0.16;
      gaze.rotation.x = gazeTarget.y * 0.16;
    }
  }

  function animate(time) {
    if (time - lastFrame >= 24) {
      const smooth = 1 - Math.exp(-Math.min(time - lastFrame, 80) / 115);
      gazeTarget.lerp(pointer, smooth);
      pose(time);
      render();
      lastFrame = time;
    }
    frame = requestAnimationFrame(animate);
  }

  function updateAnimation() {
    if (visible && !motion.matches && !contextLost && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    updateAnimation();
    renderer.domElement.style.visibility = 'hidden';
    fallback.hidden = false;
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    render();
    renderer.domElement.style.visibility = '';
    fallback.hidden = true;
    updateAnimation();
  });

  host.append(renderer.domElement);
  render();
  if (!contextLost) fallback.hidden = true;
  new ResizeObserver(render).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(host);
  document.addEventListener('visibilitychange', updateAnimation);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      pointer.set(0, 0);
      gazeTarget.set(0, 0);
      pose(0);
      render();
    }
    updateAnimation();
  });
  addEventListener('pointermove', event => {
    if (motion.matches || contextLost || event.pointerType === 'touch') return;
    const bounds = host.getBoundingClientRect();
    pointer.set(
      T.MathUtils.clamp((event.clientX - bounds.left - bounds.width / 2) / (innerWidth * 0.44), -1, 1),
      T.MathUtils.clamp((event.clientY - bounds.top - bounds.height * 0.36) / (innerHeight * 0.46), -1, 1)
    );
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => pointer.set(0, 0));
  addEventListener('blur', () => pointer.set(0, 0));
  updateAnimation();
}

start().catch(error => console.warn('Avatar 3D no disponible; se conserva el avatar local.', error));
