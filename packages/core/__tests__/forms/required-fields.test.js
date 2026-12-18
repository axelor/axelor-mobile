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

import {
  isObjectMissingRequiredField,
  updateRequiredFieldsOfConfig,
  validateSchema,
} from '../../src/forms/validation.helpers';

jest.mock('@axelor/aos-mobile-ui', () => ({
  checkNullString: value => value == null || String(value).trim() === '',
}));

const getConfig = fields => ({modelName: 'com.axelor.Test', fields});

const TEXT = getConfig({
  name: {type: 'string', widget: 'default', required: true},
});
const LIST = getConfig({
  partners: {type: 'array', widget: 'custom', required: true},
});
const OPTIONAL_LIST = getConfig({
  partners: {type: 'array', widget: 'custom'},
});

const isValid = (config, value) =>
  validateSchema(config, value).then(
    () => true,
    () => false,
  );

describe('Required fields', () => {
  describe('isObjectMissingRequiredField', () => {
    it('finds a required field without a value', () => {
      expect(isObjectMissingRequiredField({}, TEXT)).toBe(true);
      expect(isObjectMissingRequiredField({name: null}, TEXT)).toBe(true);
    });

    it('finds an empty required text', () => {
      expect(isObjectMissingRequiredField({name: ''}, TEXT)).toBe(true);
      expect(isObjectMissingRequiredField({name: '  '}, TEXT)).toBe(true);
    });

    it('finds an empty required list', () => {
      expect(isObjectMissingRequiredField({partners: []}, LIST)).toBe(true);
    });

    it('accepts filled required fields', () => {
      expect(isObjectMissingRequiredField({name: 'Apollo'}, TEXT)).toBe(false);
      expect(isObjectMissingRequiredField({partners: [{id: 1}]}, LIST)).toBe(
        false,
      );
    });

    it('does not check the fields that are not required', () => {
      expect(isObjectMissingRequiredField({partners: []}, OPTIONAL_LIST)).toBe(
        false,
      );
    });
  });

  describe('validateSchema', () => {
    it('refuses an empty required list', async () => {
      expect(await isValid(LIST, {partners: []})).toBe(false);
      expect(await isValid(LIST, {})).toBe(false);
    });

    it('accepts a required list with a value', async () => {
      expect(await isValid(LIST, {partners: [{id: 1}]})).toBe(true);
    });

    it('accepts an empty list that is not required', async () => {
      expect(await isValid(OPTIONAL_LIST, {partners: []})).toBe(true);
    });

    it('refuses an empty required text', async () => {
      expect(await isValid(TEXT, {name: ''})).toBe(false);
    });
  });

  describe('with the other options of a field', () => {
    // The form validates the config resolved for the current values
    const isValidInForm = (config, value) =>
      isValid(
        updateRequiredFieldsOfConfig(config, {
          objectState: value,
          storeState: {},
        }),
        value,
      );

    it('keeps the minimum set on a required list', async () => {
      const config = getConfig({
        partners: {
          type: 'array',
          widget: 'custom',
          required: true,
          validationOptions: {min: {value: 3}},
        },
      });

      expect(await isValid(config, {partners: [{id: 1}]})).toBe(false);
      expect(
        await isValid(config, {partners: [{id: 1}, {id: 2}, {id: 3}]}),
      ).toBe(true);
    });

    it('refuses an empty required list even with a minimum of 0', async () => {
      const config = getConfig({
        partners: {
          type: 'array',
          widget: 'custom',
          required: true,
          validationOptions: {min: {value: 0}},
        },
      });

      expect(await isValid(config, {partners: []})).toBe(false);
    });

    it('does not require a hidden list', async () => {
      const config = getConfig({
        partners: {
          type: 'array',
          widget: 'custom',
          required: true,
          hideIf: () => true,
        },
      });

      expect(await isValidInForm(config, {partners: []})).toBe(true);
    });

    it('requires a list when its condition is met', async () => {
      const config = getConfig({
        partners: {
          type: 'array',
          widget: 'custom',
          requiredIf: ({objectState}) => objectState?.isClient === true,
        },
      });

      expect(await isValidInForm(config, {isClient: true, partners: []})).toBe(
        false,
      );
      expect(await isValidInForm(config, {isClient: false, partners: []})).toBe(
        true,
      );
    });

    it('does not require a list in a hidden panel', async () => {
      const config = {
        ...getConfig({
          partners: {
            type: 'array',
            widget: 'custom',
            required: true,
            parentPanel: 'inner',
          },
        }),
        panels: {
          outer: {hideIf: ({objectState}) => objectState?.isClient !== true},
          inner: {parent: 'outer'},
        },
      };

      expect(await isValidInForm(config, {partners: []})).toBe(true);
      expect(
        isObjectMissingRequiredField(
          {partners: []},
          updateRequiredFieldsOfConfig(config, {
            objectState: {partners: []},
            storeState: {},
          }),
        ),
      ).toBe(false);
      expect(await isValidInForm(config, {isClient: true, partners: []})).toBe(
        false,
      );
    });

    it('gives one error for an empty required text', async () => {
      const error = await validateSchema(TEXT, {name: ''}).catch(e => e);

      expect(error.inner).toHaveLength(1);
    });

    it('refuses a required text with only spaces', async () => {
      expect(await isValid(TEXT, {name: '   '})).toBe(false);
      expect(await isValid(TEXT, {name: ' Apollo '})).toBe(true);
    });

    it('accepts false and 0 in required fields', async () => {
      const config = getConfig({
        isClient: {type: 'boolean', widget: 'default', required: true},
        quantity: {type: 'number', widget: 'default', required: true},
      });
      const value = {isClient: false, quantity: 0};

      expect(await isValid(config, value)).toBe(true);
      expect(isObjectMissingRequiredField(value, config)).toBe(false);
    });

    it('checks only the value of a type without its own rules', async () => {
      const optional = getConfig({
        code: {type: 'color', widget: 'default'},
      });
      const required = getConfig({
        code: {type: 'color', widget: 'default', required: true},
      });

      expect(await isValid(optional, {})).toBe(true);
      expect(await isValid(required, {code: '#fff'})).toBe(true);
      expect(await isValid(required, {})).toBe(false);
      expect(await isValid(required, {code: '  '})).toBe(false);
    });

    it('checks the format of a uuid and accepts an empty optional one', async () => {
      const optional = getConfig({
        reference: {type: 'uuid', widget: 'default'},
      });
      const required = getConfig({
        reference: {type: 'uuid', widget: 'default', required: true},
      });
      const uuid = '3F2B8C1E-4D5A-4B6C-9E7F-0A1B2C3D4E5F';

      expect(await isValid(optional, {reference: uuid})).toBe(true);
      expect(await isValid(optional, {reference: 'not-a-uuid'})).toBe(false);
      expect(await isValid(optional, {reference: ''})).toBe(true);
      expect(await isValid(optional, {})).toBe(true);
      expect(await isValid(required, {reference: ''})).toBe(false);
      expect(await isValid(required, {reference: uuid})).toBe(true);
    });
  });
});
