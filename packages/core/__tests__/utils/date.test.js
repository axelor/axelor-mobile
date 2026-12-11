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

// A time zone ahead of UTC, where the local day and the UTC day differ
process.env.TZ = 'Asia/Kolkata';

import {getEndOfDay, getStartOfDay} from '../../src/utils/date';

describe('day bounds', () => {
  const date = new Date(2026, 10, 26, 15, 30);

  it('starts the day at 00:00 local time', () => {
    const start = getStartOfDay(date);

    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth()).toBe(10);
    expect(start.getDate()).toBe(26);
    expect(start.getHours()).toBe(0);
    expect(start.getMinutes()).toBe(0);
  });

  it('ends the day at 24:00 local time', () => {
    const end = getEndOfDay(date);

    expect(end.getFullYear()).toBe(2026);
    expect(end.getMonth()).toBe(10);
    expect(end.getDate()).toBe(27);
    expect(end.getHours()).toBe(0);
    expect(end.getMinutes()).toBe(0);
  });
});
