// @polsia:user-owned
//
// Who may call POST /api/pdf/document. Return null to allow, or a Response to
// refuse (the route returns it and never renders). Open by default so apps
// upgraded from older versions keep working; restrict it with a recipe from the
// pdf module AGENT.md (signed-in users, per-document checks). Edit in place, keep
// the signature, and do not read the body here (use req.clone()).

import 'server-only';

export async function authorizePdf(_req: Request): Promise<Response | null> {
  return null;
}
