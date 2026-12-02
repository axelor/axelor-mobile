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

import {getSessionCookie} from '../../src/api/session-cookie';

const CREATED =
  'JSESSIONID=created-session; Path=/axelor-erp; HttpOnly; SameSite=lax';
const REMOVED =
  'JSESSIONID=deleteMe; Path=/axelor-erp; Max-Age=0; Expires=Tue, 01-Dec-2026 07:04:46 GMT; SameSite=lax';
const SIGNED_IN =
  'JSESSIONID=signed-in-session; Path=/axelor-erp; HttpOnly; SameSite=lax';
const CSRF = 'CSRF-TOKEN=token-value; Path=/axelor-erp; SameSite=Lax';
const REMEMBER_ME_REMOVED =
  'rememberMe=deleteMe; Path=/axelor-erp; Max-Age=0; Expires=Tue, 01-Dec-2026 07:07:28 GMT; SameSite=lax';

describe('getSessionCookie', () => {
  it('keeps the signed-in session when the session is renewed at sign-in', () => {
    const joinedHeader = [CREATED, REMOVED, SIGNED_IN, CSRF].join(', ');

    expect(getSessionCookie([joinedHeader])).toBe(
      'JSESSIONID=signed-in-session;',
    );
  });

  it('reads the same cookies when they come as separate entries', () => {
    expect(getSessionCookie([CREATED, REMOVED, SIGNED_IN, CSRF])).toBe(
      'JSESSIONID=signed-in-session;',
    );
  });

  it('keeps the only session when the server sets a single one', () => {
    const joinedHeader = [
      'JSESSIONID=76CB02; Path=/axelor-erp; HttpOnly',
      REMEMBER_ME_REMOVED,
      CSRF,
    ].join(', ');

    expect(getSessionCookie(joinedHeader)).toBe('JSESSIONID=76CB02;');
  });

  it('keeps the expiry date of the session cookie in one piece', () => {
    const joinedHeader = [
      'JSESSIONID=fresh-session; Path=/',
      'JSESSIONID=stale-session; Expires=Wed, 02-Dec-2026 10:00:00 GMT; Max-Age=0',
      'XJSESSIONID=other-cookie; Path=/',
    ].join(',');

    expect(getSessionCookie(joinedHeader)).toBe('JSESSIONID=fresh-session;');
  });

  it('returns undefined without a valid session cookie', () => {
    expect(getSessionCookie(undefined)).toBeUndefined();
    expect(getSessionCookie([CSRF])).toBeUndefined();
    expect(getSessionCookie([REMOVED])).toBeUndefined();
  });
});
