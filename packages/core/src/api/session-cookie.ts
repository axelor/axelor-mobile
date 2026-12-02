/*
 * Axelor Business Solutions
 *
 * Copyright (C) 2026 Axelor (<http://axelor.com>).
 *
 * This program is free software: you can redistribute it and/or  modify
 * it under the terms of the GNU Affero General Public License, version 3,
 * as published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

const SESSION_COOKIE_NAME = 'JSESSIONID';
const REMOVED_SESSION_VALUE = 'deleteMe';
const COOKIE_SEPARATOR_REGEX = /,\s*(?=[^\s;,=]+=)/;
const EXPIRED_COOKIE_REGEX = /;\s*max-age=0\s*(;|$)/i;

function splitSetCookieHeader(setCookie: string | string[]): string[] {
  const headers = Array.isArray(setCookie) ? setCookie : [setCookie];

  return headers.flatMap(header => header.split(COOKIE_SEPARATOR_REGEX));
}

export function getSessionCookie(
  setCookie: string | string[] | undefined,
): string | undefined {
  if (setCookie == null) {
    return undefined;
  }

  const sessionValues = splitSetCookieHeader(setCookie)
    .map(cookie => cookie.trim())
    .filter(cookie => cookie.startsWith(`${SESSION_COOKIE_NAME}=`))
    .filter(cookie => !EXPIRED_COOKIE_REGEX.test(cookie))
    .map(cookie => cookie.slice(SESSION_COOKIE_NAME.length + 1).split(';')[0])
    .filter(value => value !== '' && value !== REMOVED_SESSION_VALUE);
  const sessionValue = sessionValues[sessionValues.length - 1];

  return sessionValue == null
    ? undefined
    : `${SESSION_COOKIE_NAME}=${sessionValue};`;
}
