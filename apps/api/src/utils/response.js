/** Helper respons standar: { success, data, meta? } */

export function ok(res, data, meta) {
  return res.status(200).json({ success: true, data, ...(meta ? { meta } : {}) });
}

export function created(res, data) {
  return res.status(201).json({ success: true, data });
}

export function paginated(res, items, { page, limit, total }) {
  return ok(res, items, { page, limit, total });
}
