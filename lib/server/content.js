import 'server-only';
import { randomUUID } from 'node:crypto';
import { getDatabase, databaseConfigured } from '../../database/connection.mjs';
import { FACULTY, RESULTS } from '../../data/siteData';
import { HttpError } from './http';

const tables = { faculty: 'academy_faculty', results: 'academy_results' };
export function contentTable(collection) {
  if (!Object.hasOwn(tables, collection))
    throw new HttpError(404, 'Section not found.');
  return tables[collection];
}
export async function listContent(collection) {
  const [rows] = await getDatabase().execute(
    `SELECT id, data, sort_order FROM ${contentTable(collection)} ORDER BY sort_order, id`,
  );
  return rows.map((row) => ({
    ...(typeof row.data === 'string' ? JSON.parse(row.data) : row.data),
    id: row.id,
    sortOrder: row.sort_order,
  }));
}
export async function publicContent(collection) {
  // Existing website works before SQL is configured. A configured-but-broken DB
  // must not silently resurrect deleted seed records.
  if (!databaseConfigured())
    return collection === 'faculty' ? FACULTY : RESULTS;
  return listContent(collection);
}
export function validateRecord(collection, input) {
  contentTable(collection);
  const text = (key, limit, required = false) => {
    if (typeof input[key] !== 'string' && input[key] != null)
      throw new HttpError(400, `Please check ${key}.`);
    const value = (input[key] || '').trim();
    if (value.length > limit || (required && !value))
      throw new HttpError(
        400,
        `Please check ${key} (maximum ${limit} characters).`,
      );
    return value;
  };
  const name = text('name', 100, true);
  const sortOrder = Number(input.sortOrder ?? 0);
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10000)
    throw new HttpError(
      400,
      'Display order must be a whole number between 0 and 10000.',
    );
  const photo = text('photo', 150);
  if (
    photo &&
    !/^\/api\/media\/[a-f0-9-]{36}$/.test(photo) &&
    !/^\/images\/[a-zA-Z0-9/_-]+\.(webp|png|jpe?g)$/.test(photo)
  ) {
    throw new HttpError(400, 'Please upload a picture using the image picker.');
  }
  if (collection === 'faculty') {
    const glyph = text('glyph', 25) || 'founder';
    if (
      ![
        'founder',
        'physics',
        'chemistry',
        'biology',
        'mathematics',
        'commerce',
      ].includes(glyph)
    )
      throw new HttpError(400, 'Please choose a valid subject illustration.');
    if (input.featured != null && typeof input.featured !== 'boolean')
      throw new HttpError(400, 'Invalid spotlight selection.');
    return {
      name,
      role: text('role', 150, true),
      subject: text('subject', 180, true),
      qualification: text('qualification', 200),
      experience: text('experience', 150),
      initials:
        text('initials', 5) ||
        name
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join('')
          .toUpperCase(),
      tag: text('tag', 80),
      glyph,
      photo: photo || null,
      featured: Boolean(input.featured),
      sortOrder,
    };
  }
  const year = text('year', 4, true);
  const numericScore = Number(input.numericScore);
  if (!/^\d{4}$/.test(year) || Number(year) < 1950 || Number(year) > 2200)
    throw new HttpError(400, 'Enter a valid four-digit result year.');
  if (
    input.numericScore === '' ||
    input.numericScore == null ||
    !Number.isFinite(numericScore) ||
    numericScore < 0 ||
    numericScore > 100
  )
    throw new HttpError(400, 'Ranking score must be between 0 and 100.');
  if (
    !Array.isArray(input.achievements) ||
    input.achievements.length > 12 ||
    input.achievements.some(
      (value) => typeof value !== 'string' || value.length > 200,
    )
  )
    throw new HttpError(
      400,
      'Use up to 12 achievements, each under 200 characters.',
    );
  return {
    name,
    year,
    stream: text('stream', 100, true),
    course: text('course', 150),
    scoreDisplay: text('scoreDisplay', 80, true),
    numericScore,
    achievements: input.achievements
      .map((value) => value.trim())
      .filter(Boolean),
    photo: photo || null,
    sortOrder,
  };
}
export async function saveContent(collection, input, id) {
  const data = validateRecord(collection, input);
  const table = contentTable(collection);
  const connection = await getDatabase().getConnection();
  const recordId = id || randomUUID();
  try {
    await connection.beginTransaction();
    if (id) {
      const [rows] = await connection.execute(
        `SELECT id FROM ${table} WHERE id = ? FOR UPDATE`,
        [id],
      );
      if (!rows.length)
        throw new HttpError(404, 'This record no longer exists.');
    }
    if (data.photo?.startsWith('/api/media/')) {
      const [rows] = await connection.execute(
        'SELECT id FROM academy_media WHERE id = ?',
        [data.photo.split('/').at(-1)],
      );
      if (!rows.length)
        throw new HttpError(
          400,
          'This picture is unavailable. Please upload it again.',
        );
    }
    if (collection === 'faculty' && data.featured) {
      await connection.execute(
        "UPDATE academy_faculty SET data = JSON_SET(data, '$.featured', JSON_EXTRACT('false', '$')) WHERE id <> ?",
        [recordId],
      );
    }
    await connection.execute(
      id
        ? `UPDATE ${table} SET data = ?, sort_order = ? WHERE id = ?`
        : `INSERT INTO ${table} (data, sort_order, id) VALUES (?, ?, ?)`,
      [JSON.stringify({ ...data, id: recordId }), data.sortOrder, recordId],
    );
    await connection.commit();
    return { ...data, id: recordId };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
export async function deleteContent(collection, id) {
  const [result] = await getDatabase().execute(
    `DELETE FROM ${contentTable(collection)} WHERE id = ?`,
    [id],
  );
  if (!result.affectedRows)
    throw new HttpError(404, 'This record no longer exists.');
}
