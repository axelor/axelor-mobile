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

// Loading the whole core package fails in jest: the module only needs these
// two exports while it loads, and the tool only calls getPermitted
jest.mock('@axelor/aos-mobile-core', () => ({
  getPermitted: jest.requireActual('../../../core/src/permissions/hooks')
    .getPermitted,
  schemaContructor: jest.requireActual(
    '../../../core/src/app/module-generation.helper',
  ).schemaContructor,
}));
jest.mock('../../../core/src/redux/hooks', () => ({}));
jest.mock('../../../core/src/features/permissionSlice', () => ({}));

import {HrModule} from '../src';

const TIMER = 'com.axelor.apps.hr.db.TSTimer';

const tool = HrModule.globalTools.find(({key}) => key === 'hr_activeTimer');

const isHidden = ({
  enableTimer = true,
  user = {code: 'mobile'},
  timerPermission = {canRead: true, canWrite: true},
} = {}) =>
  tool.hideIf({
    storeState: {
      appConfig: {timesheet: {enableTimer}},
      user: {user},
      permission: {modelsPermissions: {[TIMER]: timerPermission}},
    },
  });

describe('Active timer tool', () => {
  it('shows to a user who can write timers', () => {
    expect(isHidden()).toBe(false);
  });

  it('hides when timers are disabled', () => {
    expect(isHidden({enableTimer: false})).toBe(true);
  });

  it('hides from a user who cannot write timers', () => {
    expect(isHidden({timerPermission: {canRead: true, canWrite: false}})).toBe(
      true,
    );
  });

  it('shows to the admin user, whatever the permissions', () => {
    expect(
      isHidden({user: {code: 'admin'}, timerPermission: {canWrite: false}}),
    ).toBe(false);
  });
});
