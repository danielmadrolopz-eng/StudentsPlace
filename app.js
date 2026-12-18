
const $ = (s, root = document) => root.querySelector(s);

let db;
let sessionUser = null;
let remoteListings = [];

const SUPABASE_URL = 'https://ojgodhzvoilpbojgqydn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_oslhNxOKMoetBs7YZ3e8fg_H575LrqF';

const read = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

const currentUser = () => read('sp_user', null);

const demoListings = [
  {
    id: 'demo1',
    title: 'Habitación luminosa cerca de la universidad',
    city: 'Sevilla',
    area: 'Nervión',
    type: 'Habitación',
    price: 390,
    available: 'Septiembre',
    description: 'Habitación amueblada en piso compartido, con zonas comunes y buena conexión de transporte.',
    owner: 'Propietario StudentsPlace'
  },
  {
    id: 'demo2',
    title: 'Piso compartido recién reformado',
    city: 'Sevilla',
    area: 'Triana',
    type: 'Piso compartido',
    price: 450,
    available: 'Inmediata',
    description: 'Piso luminoso, ambiente tranquilo y gastos negociables.',
    owner: 'Propietario StudentsPlace'
  },
  {
    id: 'demo3',
    title: 'Habitación individual para estudiante',
    city: 'Córdoba',
    area: 'Centro',
    type: 'Habitación',
    price: 320,
    available: 'Octubre',
    description: 'Habitación individual con escritorio, armario y wifi.',
    owner: 'Propietario StudentsPlace'
  }
];

const listings = () => [...demoListings, ...remoteListings];

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2800);
}

function nav(active = '') {
  return `
    <div class="wrap nav">
      <a class="brand" href="index.html">Students<span>Place</span>.</a>
      <nav class="navlinks">
        <a class="${active === 'home' ? 'active' : ''}" href="index.html">Inicio</a>
        <a class="${active === 'homes' ? 'active' : ''}" href="alojamientos.html">Alojamientos</a>
        <a class="${active === 'students' ? 'active' : ''}" href="estudiantes.html">Estudiantes</a>
        <a class="${active === 'publish' ? 'active' : ''}" href="publicar.html">Publicar</a>
      </nav>
      <div class="navright">
        ${currentUser()
          ? `<a class="btn secondary" href="cuenta.html">Mi cuenta</a>
             <button class="ghost" onclick="logout()">Salir</button>`
          : `<a class="btn ghost" href="entrar.html">Entrar</a>
             <a class="btn" href="registro.html">Crear cuenta</a>`}
      </div>
      <button class="menu ghost" onclick="toast('Usa los enlaces de navegación de la página.')">☰</button>
    </div>`;
}

function footer() {
  return `
    <footer class="footer">
      <div class="wrap footer-grid">
        <div>
          <a class="brand" href="index.html">Students<span>Place</span>.</a>
          <p>Un lugar donde encontrar alojamiento y personas con las que compartir una nueva etapa.</p>
        </div>
        <div>
          <a href="alojamientos.html">Alojamientos</a>
          <a href="estudiantes.html">Estudiantes</a>
          <a href="publicar.html">Publicar</a>
          <a href="contacto.html">Contacto</a>
          <p>© 2026 StudentsPlace · Proyecto independiente</p>
        </div>
      </div>
    </footer>`;
}

function shell(content, active = '') {
  $('#app').innerHTML = nav(active) + content + footer();
}

function card(x) {
  return `
    <article class="card">
      <div class="property-img">⌂</div>
      <div class="card-body">
        <span class="tag">${esc(x.type)}</span>
        <h3>${esc(x.title)}</h3>
        <p class="muted">⌖ ${esc(x.area || '')} · ${esc(x.city)}</p>
        <p class="muted">${esc(x.description).slice(0, 105)}${x.description.length > 105 ? '…' : ''}</p>
        <div class="card-foot">
          <div class="price">${x.price} € <small>/ mes</small></div>
          <a class="btn secondary" href="alojamiento.html?id=${encodeURIComponent(x.id)}">Ver alojamiento</a>
        </div>
      </div>
    </article>`;
}

async function initSupabase() {
  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );

    db = createClient(SUPABASE_URL, SUPABASE_KEY);

    const { data: { session } } = await db.auth.getSession();
    sessionUser = session?.user || null;

    db.auth.onAuthStateChange((_event, session) => {
      sessionUser = session?.user || null;
      write('sp_user', sessionUser ? {
        name: sessionUser.user_metadata?.name || sessionUser.email,
        email: sessionUser.email,
        role: sessionUser.user_metadata?.role || 'Estudiante'
      } : null);
    });

    await loadListings();
  } catch (error) {
    console.error('Error al conectar con Supabase:', error);
    toast('No se pudo conectar con el servidor.');
  }
}

async function loadListings() {
  if (!db) return;

  const { data, error } = await db
    .from('pisos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error cargando alojamientos:', error);
    return;
  }

  remoteListings = (data || []).map(x => ({
    id: x.id,
    title: x.titulo,
    city: x.ciudad,
    area: x.zona || '',
    type: x.tipo,
    price: x.precio,
    available: x.disponibilidad,
    description: x.descripcion || '',
    owner: x.propietario_id
  }));
}

async function home() {
  await loadListings();

  shell(`
    <main>
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <span class="eyebrow">TU PRÓXIMA ETAPA EMPIEZA AQUÍ</span>
            <h1>Encuentra tu lugar.<br><em>Conoce a quien</em><br>lo comparte.</h1>
            <p class="lead">Mucho más que encontrar una habitación. Descubre alojamientos y conecta con personas con las que encajar.</p>
            <div class="hero-actions">
              <a class="btn" href="alojamientos.html">Explorar alojamientos →</a>
              <a class="btn ghost" href="estudiantes.html">Conocer estudiantes</a>
            </div>
            <div class="stats">
              <div class="stat"><strong>01</strong><small>Busca alojamiento</small></div>
              <div class="stat"><strong>02</strong><small>Conoce personas</small></div>
              <div class="stat"><strong>03</strong><small>Encuentra tu lugar</small></div>
            </div>
          </div>
          <div class="hero-art">
            <div class="art-card">
              <div class="fake-img">⌂</div>
              <h3>Tu nuevo hogar te espera</h3>
              <p>Encuentra un espacio que encaje contigo.</p>
            </div>
          </div>
        </div>
      </section>
      <section class="wrap">
        <div class="section-head">
          <div><h2>Alojamientos destacados</h2><p>Descubre algunas opciones para empezar.</p></div>
          <a class="btn secondary" href="alojamientos.html">Ver todos</a>
        </div>
        <div class="cards">${listings().slice(0, 3).map(card).join('')}</div>
      </section>
    </main>`, 'home');
}

async function homes() {
  await loadListings();

  shell(`
    <main class="wrap">
      <header class="page-head">
        <h1>Encuentra alojamiento</h1>
        <p>Busca un espacio que encaje con tu presupuesto y tu próxima etapa.</p>
      </header>
      <form class="filters" id="filters">
        <input name="q" placeholder="Ciudad o palabra clave">
        <select name="type">
          <option value="">Todos los tipos</option>
          <option>Habitación</option>
          <option>Piso compartido</option>
          <option>Piso completo</option>
        </select>
        <input name="max" type="number" placeholder="Precio máximo (€)">
        <select name="available">
          <option value="">Disponibilidad</option>
          <option>Inmediata</option>
          <option>Septiembre</option>
          <option>Octubre</option>
        </select>
        <button>Buscar</button>
      </form>
      <div class="section-head">
        <div><h2 id="count">Alojamientos disponibles</h2><p>Los anuncios de ejemplo están identificados como demostración.</p></div>
        <a class="btn secondary" href="publicar.html">＋ Publicar alojamiento</a>
      </div>
      <div class="cards" id="results"></div>
    </main>`, 'homes');

  const form = $('#filters');

  function render(data) {
    $('#results').innerHTML = data.length
      ? data.map(card).join('')
      : '<div class="empty">No encontramos alojamientos con esos filtros.</div>';
    $('#count').textContent = `${data.length} alojamientos encontrados`;
  }

  render(listings());

  form.onsubmit = e => {
    e.preventDefault();
    const d = new FormData(form);
    const q = (d.get('q') || '').toLowerCase();

    render(listings().filter(x =>
      (!q || (x.city + ' ' + x.area + ' ' + x.title).toLowerCase().includes(q)) &&
      (!d.get('type') || x.type === d.get('type')) &&
      (!d.get('max') || x.price <= Number(d.get('max'))) &&
      (!d.get('available') || x.available === d.get('available'))
    ));
  };
}

async function publish() {
  await loadListings();

  shell(`
    <main class="wrap">
      <header class="page-head">
        <h1>Publica tu alojamiento</h1>
        <p>Comparte los detalles de tu habitación o piso con estudiantes que buscan hogar.</p>
      </header>
      <div class="two-col">
        <form class="panel" id="publish">
          <h2>Datos del alojamiento</h2>
          <div class="field"><label>Título del anuncio</label><input name="title" required maxlength="90"></div>
          <div class="field"><label>Ciudad</label><input name="city" required placeholder="Sevilla"></div>
          <div class="field"><label>Barrio o zona</label><input name="area" placeholder="Nervión"></div>
          <div class="field">
            <label>Tipo</label>
            <select name="type">
              <option>Habitación</option>
              <option>Piso compartido</option>
              <option>Piso completo</option>
            </select>
          </div>
          <div class="field"><label>Precio mensual (€)</label><input name="price" type="number" min="1" required></div>
          <div class="field">
            <label>Disponibilidad</label>
            <select name="available">
              <option>Inmediata</option>
              <option>Septiembre</option>
              <option>Octubre</option>
            </select>
          </div>
          <div class="field"><label>Descripción</label><textarea name="description" required></textarea></div>
          <button>Guardar anuncio</button>
        </form>
        <aside class="panel">
          <h2>Un buen anuncio genera confianza</h2>
          <p class="muted">Incluye información clara y veraz: precio, gastos, ubicación aproximada, disponibilidad y condiciones.</p>
          <div class="notice">No publiques direcciones exactas ni datos privados en el anuncio público.</div>
        </aside>
      </div>
    </main>`, 'publish');

  $('#publish').onsubmit = async e => {
    e.preventDefault();

    if (!db) {
      toast('No hay conexión con Supabase.');
      return;
    }

    const { data: { user } } = await db.auth.getUser();

    if (!user) {
      toast('Inicia sesión para publicar.');
      location.href = 'entrar.html';
      return;
    }

    const d = Object.fromEntries(new FormData(e.target));

    const { error } = await db.from('pisos').insert({
      titulo: d.title,
      ciudad: d.city,
      zona: d.area,
      tipo: d.type,
      precio: Number(d.price),
      disponibilidad: d.available,
     descripcion: d.description,
propietario_id: user.id
    });

    if (error) {
      console.error(error);
      toast('No se pudo guardar el anuncio: ' + error.message);
      return;
    }

    toast('¡Alojamiento publicado!');
    location.href = 'alojamientos.html';
  };
}

async function register() {
  shell(`
    <main class="wrap auth">
      <form class="panel" id="register">
        <h1>Únete a StudentsPlace</h1>
        <p class="muted">Crea tu cuenta para empezar a conectar.</p>
        <div class="field"><label>Nombre</label><input name="name" required maxlength="50"></div>
        <div class="field"><label>Correo electrónico</label><input name="email" type="email" required></div>
        <div class="field"><label>Contraseña</label><input name="password" type="password" minlength="8" required></div>
        <div class="field">
          <label>Quiero registrarme como</label>
          <select name="role"><option>Estudiante</option><option>Propietario</option></select>
        </div>
        <button>Crear cuenta</button>
        <p class="muted">¿Ya tienes cuenta? <a href="entrar.html">Entrar</a></p>
      </form>
    </main>`);

  $('#register').onsubmit = async e => {
    e.preventDefault();

    if (!db) {
      toast('No hay conexión con Supabase.');
      return;
    }

    const d = Object.fromEntries(new FormData(e.target));

    const { data, error } = await db.auth.signUp({
      email: d.email,
      password: d.password,
      options: {
        data: {
          name: d.name,
          role: d.role
        }
      }
    });

    if (error) {
      toast(error.message);
      return;
    }

    if (!data.session) {
      toast('Revisa tu correo para confirmar la cuenta.');
      return;
    }

    toast('Cuenta creada correctamente.');
    location.href = 'cuenta.html';
  };
}

async function login() {
  shell(`
    <main class="wrap auth">
      <form class="panel" id="login">
        <h1>Bienvenido de nuevo</h1>
        <p class="muted">Accede a tu espacio.</p>
        <div class="field"><label>Correo electrónico</label><input name="email" type="email" required></div>
        <div class="field"><label>Contraseña</label><input name="password" type="password" required></div>
        <button>Entrar</button>
        <p class="muted">¿Aún no tienes cuenta? <a href="registro.html">Regístrate</a></p>
      </form>
    </main>`);

  $('#login').onsubmit = async e => {
    e.preventDefault();

    if (!db) {
      toast('No hay conexión con Supabase.');
      return;
    }

    const d = Object.fromEntries(new FormData(e.target));

    const { error } = await db.auth.signInWithPassword({
      email: d.email,
      password: d.password
    });

    if (error) {
      toast(error.message);
      return;
    }

    toast('Bienvenido de nuevo.');
    location.href = 'cuenta.html';
  };
}

async function students() {
  shell(`
    <main class="wrap">
      <header class="page-head">
        <h1>Conoce a otros estudiantes</h1>
        <p>Descubre quién busca compartir piso y qué tipo de convivencia prefiere.</p>
      </header>
      <div class="notice">Los perfiles públicos estarán disponibles cuando se configure la tabla de perfiles.</div>
    </main>`, 'students');
}

async function account() {
  const { data: { user } } = await db.auth.getUser();

  if (!user) {
    location.href = 'entrar.html';
    return;
  }

  const name = user.user_metadata?.name || user.email;

  shell(`
    <main class="wrap">
      <header class="page-head">
        <h1>Mi espacio</h1>
        <p>Hola, ${esc(name)}.</p>
      </header>
      <div class="panel">
        <h2>Tu cuenta</h2>
        <p><b>${esc(name)}</b></p>
        <p class="muted">${esc(user.email)}</p>
        <a class="btn secondary" href="publicar.html">＋ Publicar alojamiento</a>
        <button class="ghost" onclick="logout()">Cerrar sesión</button>
      </div>
    </main>`);
}

async function detail() {
  await loadListings();

  const id = new URLSearchParams(location.search).get('id');
  const x = listings().find(a => String(a.id) === id);

  shell(`
    <main class="wrap">
      <header class="page-head"><a href="alojamientos.html" class="muted">← Volver a alojamientos</a></header>
      ${x ? `
        <div class="listing-detail">
          <div class="property-img">⌂</div>
          <div>
            <span class="tag">${esc(x.type)}</span>
            <h1>${esc(x.title)}</h1>
            <p class="muted">⌖ ${esc(x.area || '')} · ${esc(x.city)}</p>
            <div class="price">${x.price} € <small>/ mes</small></div>
            <p>${esc(x.description)}</p>
            <p><b>Disponibilidad:</b> ${esc(x.available)}</p>
            <div class="notice">Antes de compartir datos personales o realizar pagos, verifica la identidad del anunciante.</div>
          </div>
        </div>` : '<div class="empty">No se ha encontrado este alojamiento.</div>'}
    </main>`, 'homes');
}

function contact() {
  shell(`
    <main class="wrap">
      <header class="page-head"><h1>Hablemos</h1><p>¿Tienes dudas o sugerencias? Escríbenos.</p></header>
      <form class="panel" style="max-width:650px" id="contact">
        <div class="field"><label>Nombre</label><input name="name" required></div>
        <div class="field"><label>Email</label><input name="email" type="email" required></div>
        <div class="field"><label>Mensaje</label><textarea name="message" required></textarea></div>
        <button>Preparar correo</button>
      </form>
    </main>`);

  $('#contact').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    location.href = `mailto:?subject=${encodeURIComponent('Consulta StudentsPlace de ' + d.name)}&body=${encodeURIComponent(d.message + '\n\nContacto: ' + d.email)}`;
  };
}

async function logout() {
  if (db) await db.auth.signOut();
  write('sp_user', null);
  location.href = 'index.html';
}

const page = location.pathname.split('/').pop() || 'index.html';

(async () => {
  await initSupabase();

  const pages = {
    'index.html': home,
    'alojamientos.html': homes,
    'estudiantes.html': students,
    'publicar.html': publish,
    'registro.html': register,
    'entrar.html': login,
    'cuenta.html': account,
    'alojamiento.html': detail,
    'contacto.html': contact
  };

  await (pages[page] || home)();
})();
