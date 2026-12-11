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

import React from 'react';
import renderer, {act} from 'react-test-renderer';
import HeaderOptionMenu from '../../src/navigator/components/header/HeaderOptionMenu';

const mockState = {appConfig: {mobileSettings: {apps: {}}}};

jest.mock('../../src/redux/hooks', () => ({
  useSelector: fn => fn(mockState),
}));
jest.mock('@axelor/aos-mobile-ui', () => ({
  Card: () => null,
  DropdownMenu: () => null,
  DropdownMenuItem: () => null,
}));
jest.mock(
  '../../src/navigator/components/header/HeaderOptionMenuItem',
  () => () => null,
);

describe('HeaderOptionMenu', () => {
  const realAll = Promise.all.bind(Promise);

  afterEach(() => {
    Promise.all = realAll;
  });

  it('resolves the generic actions once when none are passed', async () => {
    let runs = 0;

    // One call per run of the effect that resolves the generic actions
    Promise.all = actions => {
      runs++;
      // Stops the loop if the effect keeps running
      return runs > 20 ? new Promise(() => {}) : realAll(actions);
    };

    await act(async () => {
      renderer.create(<HeaderOptionMenu model="Lead" modelId={1} />);
    });

    expect(runs).toBe(1);
  });
});
