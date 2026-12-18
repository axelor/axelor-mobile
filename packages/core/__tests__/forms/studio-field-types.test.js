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

import {mapStudioFields} from '../../src/forms/studio/display.helpers';

jest.mock('../../src/components', () => ({
  CustomButton: () => null,
  CustomPicker: () => null,
  CustomSearchBar: () => null,
  CustomTagList: () => null,
}));
jest.mock('../../src/i18n', () => ({}));

const getStudioField = (name, type, extra = {}) => ({
  name,
  title: name,
  type,
  sequence: 1,
  modelField: 'attrs',
  uniqueModel: 'com.axelor.Test',
  ...extra,
});

const mapFields = items => mapStudioFields(items, {}).fields;

describe('Studio field types', () => {
  it('keeps the uuid type of a uuid field', () => {
    const {reference} = mapFields([getStudioField('reference', 'uuid')]);

    expect(reference.type).toBe('uuid');
    expect(reference.widget).toBeUndefined();
  });

  it('shows an enum field as a picker of its values', () => {
    const {status} = mapFields([getStudioField('status', 'enum')]);

    expect(status.type).toBe('string');
    expect(status.widget).toBe('custom');
    expect(status.customComponent).toBe(
      require('../../src/components').CustomPicker,
    );
    expect(status.options.item.name).toBe('status');
  });

  it('leaves out the fields linked to a Studio model', () => {
    const fields = mapFields([
      getStudioField('record', 'json-many-to-one'),
      getStudioField('records', 'json-many-to-many'),
      getStudioField('lines', 'json-one-to-many'),
      getStudioField('name', 'string'),
    ]);

    expect(Object.keys(fields)).toEqual(['name']);
  });
});
