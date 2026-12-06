// End-to-end checks against a LOCAL DISPOSABLE database/server only.
// Start the server with SMTP_PASS empty: these checks submit test enquiries.
import assert from 'node:assert/strict';
import sharp from 'sharp';

const base = process.env.TEST_BASE_URL || 'http://localhost:3107';
const email = process.env.ADMIN_TEST_EMAIL;
const originalPassword = process.env.ADMIN_TEST_PASSWORD;
if (
  process.env.ADMIN_TEST_DISPOSABLE_DATABASE !== 'true' ||
  !['localhost', '127.0.0.1'].includes(new URL(base).hostname) ||
  !email ||
  !originalPassword
) {
  throw new Error(
    'Use a local disposable database and set ADMIN_TEST_DISPOSABLE_DATABASE=true, ADMIN_TEST_EMAIL, ADMIN_TEST_PASSWORD, and TEST_BASE_URL. Never run against production.',
  );
}
let cookie = '';
let currentPassword = originalPassword;
let facultyId;
let resultId;
let checks = 0;
const password2 = 'Temporary replacement admin password!2026';
const assertCheck = (condition, message) => {
  assert.ok(condition, message);
  checks++;
};
async function call(
  path,
  { method = 'GET', body, headers = {}, authenticated = true } = {},
) {
  return fetch(new URL(path, base), {
    method,
    headers: {
      origin: new URL(base).origin,
      ...(authenticated && cookie ? { cookie } : {}),
      ...(body && typeof body === 'object' && !Buffer.isBuffer(body)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...headers,
    },
    body:
      body && typeof body === 'object' && !Buffer.isBuffer(body)
        ? JSON.stringify(body)
        : body,
  });
}
async function login(password = currentPassword) {
  const response = await call('/api/admin/login', {
    method: 'POST',
    body: { email, password },
    authenticated: false,
  });
  assert.equal(response.status, 200, await response.text());
  const header = response.headers.get('set-cookie');
  assertCheck(
    /HttpOnly/i.test(header) && /SameSite=strict/i.test(header),
    'Protected cookie attributes',
  );
  cookie = header.split(';')[0];
}
async function data(path, options, expected = 200) {
  const response = await call(path, options);
  const payload = await response.json();
  assert.equal(response.status, expected, JSON.stringify(payload));
  checks++;
  return payload;
}
try {
  const adminHTML = await (
    await call('/admin', { authenticated: false })
  ).text();
  assertCheck(
    adminHTML.includes('Sign in to your academy') &&
      adminHTML.includes('noindex'),
    'Admin login renders and is noindex',
  );
  assert.equal(
    (await call('/api/admin/content/faculty', { authenticated: false })).status,
    401,
  );
  checks++;
  assert.equal(
    (await call('/api/admin/enquiries', { authenticated: false })).status,
    401,
  );
  checks++;
  assert.equal(
    (
      await call('/api/admin/login', {
        method: 'POST',
        body: { email, password: originalPassword },
        headers: { origin: 'https://untrusted.example' },
      })
    ).status,
    403,
  );
  checks++;
  assert.equal(
    (
      await call('/api/admin/login', {
        method: 'POST',
        body: { email, password: 'incorrect' },
      })
    ).status,
    401,
  );
  checks++;
  await login();
  const initial = await data('/api/admin/content/faculty');
  assertCheck(initial.records.length >= 1, 'Initial faculty imported');
  const image = await sharp({
    create: { width: 40, height: 50, channels: 3, background: '#749568' },
  })
    .png()
    .toBuffer();
  const media = await data(
    '/api/admin/media',
    { method: 'POST', body: image, headers: { 'Content-Type': 'image/png' } },
    201,
  );
  const picture = await call(media.url, { authenticated: false });
  assertCheck(
    picture.status === 200 &&
      picture.headers.get('content-type') === 'image/webp',
    'SQL-backed public image',
  );
  assertCheck(
    (await sharp(Buffer.from(await picture.arrayBuffer())).metadata())
      .format === 'webp',
    'Image decoded/re-encoded',
  );
  await data(
    '/api/admin/media',
    {
      method: 'POST',
      body: Buffer.from('<svg/>'),
      headers: { 'Content-Type': 'image/png' },
    },
    400,
  );
  const member = {
    name: 'Integration Faculty 2026',
    role: 'Subject Specialist',
    subject: 'Physics',
    qualification: 'M.Sc.',
    experience: '10 years',
    initials: 'IF',
    tag: 'Physics',
    glyph: 'physics',
    photo: media.url,
    featured: false,
    sortOrder: 99,
  };
  const created = await data(
    '/api/admin/content/faculty',
    { method: 'POST', body: member },
    201,
  );
  facultyId = created.record.id;
  assertCheck(
    (await (await call('/faculty', { authenticated: false })).text()).includes(
      member.name,
    ),
    'Faculty create reflected publicly',
  );
  assertCheck(
    (await (await call('/', { authenticated: false })).text()).includes(
      member.name,
    ),
    'Faculty create reflected on home',
  );
  await data(`/api/admin/content/faculty/${facultyId}`, {
    method: 'PATCH',
    body: { ...member, name: 'Updated Integration Faculty' },
  });
  assertCheck(
    (await (await call('/faculty', { authenticated: false })).text()).includes(
      'Updated Integration Faculty',
    ),
    'Faculty edit reflected publicly',
  );
  await data(
    '/api/admin/content/faculty',
    {
      method: 'POST',
      body: { ...member, photo: 'https://untrusted.example/image.png' },
    },
    400,
  );
  const result = {
    name: 'Integration Achiever 2027',
    year: '2027',
    stream: 'New Exam',
    course: 'New test course',
    scoreDisplay: '999 / 1000',
    numericScore: 99.9,
    achievements: ['Integration achievement'],
    photo: media.url,
    sortOrder: 0,
  };
  const achiever = await data(
    '/api/admin/content/results',
    { method: 'POST', body: result },
    201,
  );
  resultId = achiever.record.id;
  const resultHTML = await (
    await call('/results?year=2027&stream=New+Exam', { authenticated: false })
  ).text();
  assertCheck(
    resultHTML.includes(result.name) &&
      resultHTML.includes('Session 2027') &&
      resultHTML.includes(media.url),
    'New result, filter, and photo reflected publicly',
  );
  assertCheck(
    (await (await call('/', { authenticated: false })).text()).includes(
      result.name,
    ),
    'Top result reflected on home',
  );
  await data(`/api/admin/content/results/${resultId}`, {
    method: 'PATCH',
    body: { ...result, name: 'Updated Integration Achiever' },
  });
  assertCheck(
    (await (await call('/results', { authenticated: false })).text()).includes(
      'Updated Integration Achiever',
    ),
    'Result edit reflected publicly',
  );
  await data(
    `/api/admin/content/results/${resultId}`,
    { method: 'PATCH', body: { ...result, numericScore: 999 } },
    400,
  );
  await data(
    `/api/admin/content/faculty/${encodeURIComponent("' OR 1=1 --")}`,
    { method: 'DELETE' },
    404,
  );
  assertCheck(
    (await data('/api/admin/content/faculty')).records.length ===
      initial.records.length + 1,
    'Parameterized IDs do not delete other records',
  );
  const receipt = await data('/api/enquiries', {
    method: 'POST',
    authenticated: false,
    body: {
      type: 'contact',
      name: 'Integration Test Visitor',
      email: 'test@example.test',
      phone: '9872975579',
      message: 'Disposable test enquiry.',
    },
  });
  assertCheck(
    receipt.saved && receipt.emailSent === false,
    'Enquiry saved despite disabled SMTP',
  );
  const inbox = await data(
    '/api/admin/enquiries?search=Integration%20Test%20Visitor',
  );
  assertCheck(
    inbox.records.length > 0 && inbox.records[0].email_status === 'failed',
    'Enquiry appears in inbox with delivery status',
  );
  await data(`/api/admin/enquiries/${inbox.records[0].id}`, {
    method: 'PATCH',
    body: { status: 'contacted' },
  });
  assertCheck(
    (await data('/api/admin/enquiries?status=contacted')).records.some(
      (row) => row.id === inbox.records[0].id,
    ),
    'Enquiry status and filter work',
  );
  await data(
    '/api/admin/password',
    {
      method: 'POST',
      body: { currentPassword: 'incorrect', newPassword: password2 },
    },
    400,
  );
  const oldCookie = cookie;
  await data('/api/admin/password', {
    method: 'POST',
    body: { currentPassword, newPassword: password2 },
  });
  currentPassword = password2;
  assert.equal(
    (
      await call('/api/admin/content/faculty', {
        headers: { cookie: oldCookie },
      })
    ).status,
    401,
  );
  checks++;
  assert.equal(
    (
      await call('/api/admin/login', {
        method: 'POST',
        authenticated: false,
        body: { email, password: originalPassword },
      })
    ).status,
    401,
  );
  checks++;
  await login();
  await data('/api/admin/password', {
    method: 'POST',
    body: { currentPassword, newPassword: originalPassword },
  });
  currentPassword = originalPassword;
  await login();
  await data(`/api/admin/content/faculty/${facultyId}`, { method: 'DELETE' });
  facultyId = undefined;
  await data(`/api/admin/content/results/${resultId}`, { method: 'DELETE' });
  resultId = undefined;
  assertCheck(
    !(await (await call('/faculty', { authenticated: false })).text()).includes(
      'Updated Integration Faculty',
    ),
    'Faculty deletion reflected publicly',
  );
  assertCheck(
    !(await (await call('/results', { authenticated: false })).text()).includes(
      'Updated Integration Achiever',
    ),
    'Result deletion reflected publicly',
  );
  await data('/api/admin/logout', { method: 'POST' });
  assert.equal((await call('/api/admin/enquiries')).status, 401);
  checks++;
  console.log(
    `PASS: ${checks} admin HTTP/SQL checks, including authentication, uploads, CRUD, public content, inbox, password rotation, and logout.`,
  );
} finally {
  if (facultyId || resultId || currentPassword !== originalPassword) {
    try {
      await login();
      if (facultyId)
        await call(`/api/admin/content/faculty/${facultyId}`, {
          method: 'DELETE',
        });
      if (resultId)
        await call(`/api/admin/content/results/${resultId}`, {
          method: 'DELETE',
        });
      if (currentPassword !== originalPassword)
        await call('/api/admin/password', {
          method: 'POST',
          body: { currentPassword, newPassword: originalPassword },
        });
    } catch {
      console.error('Disposable test data needs cleanup.');
    }
  }
}
