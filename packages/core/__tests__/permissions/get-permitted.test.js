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

import {getPermitted} from '../../src/permissions/hooks';

jest.mock('../../src/redux/hooks', () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));
jest.mock('../../src/features/permissionSlice', () => ({}));

const TIMER = 'com.axelor.apps.hr.db.TSTimer';

const getState = ({user = {code: 'mobile'}, modelsPermissions = {}} = {}) => ({
  user: {user},
  permission: {modelsPermissions},
});

describe('getPermitted', () => {
  it('gives the permissions of the user on the model', () => {
    const storeState = getState({
      modelsPermissions: {
        [TIMER]: {
          canRead: true,
          canWrite: false,
          canCreate: false,
          canRemove: true,
        },
      },
    });

    expect(getPermitted({storeState, modelName: TIMER})).toEqual({
      key: TIMER,
      hidden: false,
      readonly: true,
      canCreate: false,
      canDelete: true,
    });
  });

  it('denies everything on a model without permission', () => {
    expect(getPermitted({storeState: getState(), modelName: TIMER})).toEqual({
      key: TIMER,
      hidden: true,
      readonly: true,
      canCreate: false,
      canDelete: false,
    });
  });

  it('allows everything to the admin user and to the admins group', () => {
    const allowed = {
      key: TIMER,
      hidden: false,
      readonly: false,
      canCreate: true,
      canDelete: true,
    };

    expect(
      getPermitted({
        storeState: getState({user: {code: 'admin'}}),
        modelName: TIMER,
      }),
    ).toEqual(allowed);
    expect(
      getPermitted({
        storeState: getState({user: {code: 'demo', group: {code: 'admins'}}}),
        modelName: TIMER,
      }),
    ).toEqual(allowed);
  });

  it('denies everything without a user and without permissions', () => {
    expect(
      getPermitted({storeState: getState({user: null}), modelName: TIMER}),
    ).toMatchObject({hidden: true, readonly: true});
  });

  it('keeps the loaded permissions without a user, like usePermitted', () => {
    const storeState = getState({
      user: null,
      modelsPermissions: {[TIMER]: {canRead: true, canWrite: true}},
    });

    // The toolbox is only shown to a signed-in user (auth token)
    expect(getPermitted({storeState, modelName: TIMER})).toMatchObject({
      hidden: false,
      readonly: false,
    });
  });
});
