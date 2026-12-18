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
import CustomPicker from '../../src/components/pages/FormView/Custom/CustomPicker';
import {fetchSelectionOptions} from '../../src/forms/studio/api.helpers';

jest.mock('@axelor/aos-mobile-ui', () => {
  const _React = require('react');

  return {Picker: props => _React.createElement('Picker', props)};
});
jest.mock('../../src/forms/studio/api.helpers', () => ({
  fetchSelectionOptions: jest.fn(),
}));

const OPTIONS = [
  {title: 'Can customize', value: 'CAN_CUSTOMIZE'},
  {title: 'Can share', value: 'CAN_SHARE'},
];

describe('CustomPicker', () => {
  beforeEach(() => {
    fetchSelectionOptions.mockReset();
    fetchSelectionOptions.mockResolvedValue(OPTIONS);
  });

  const setup = async item => {
    let tree;

    await act(async () => {
      tree = renderer.create(
        <CustomPicker title="Permission" item={item} onChange={jest.fn()} />,
      );
    });

    return tree;
  };

  it('reads the options of a field of a regular model from its model', async () => {
    const tree = await setup({
      name: 'permission',
      model: 'com.axelor.apps.project.db.ProjectTask',
      modelField: 'appJson',
    });

    expect(fetchSelectionOptions).toHaveBeenCalledWith({
      modelName: 'com.axelor.apps.project.db.ProjectTask',
      attrsPanelName: 'appJson',
      fieldName: 'permission',
    });
    expect(tree.root.findByType('Picker').props.listItems).toEqual(OPTIONS);
  });

  it('prefers the unique model when the field has one', async () => {
    await setup({
      name: 'permission',
      model: 'com.axelor.meta.db.MetaJsonRecord',
      uniqueModel: 'com.axelor.meta.db.MetaJsonRecord order',
      modelField: 'attrs',
    });

    expect(fetchSelectionOptions).toHaveBeenCalledWith(
      expect.objectContaining({
        modelName: 'com.axelor.meta.db.MetaJsonRecord order',
      }),
    );
  });
});
