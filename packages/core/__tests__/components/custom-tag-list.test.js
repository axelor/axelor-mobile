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
import CustomTagList from '../../src/components/pages/FormView/Custom/CustomTagList';
import {fetchData} from '../../src/forms';
import {
  fetchData as searchData,
  fetchModelFields,
} from '../../src/forms/studio/api.helpers';

const mockColors = {infoColor: {background_light: '#eef', foreground: '#00f'}};

jest.mock('@axelor/aos-mobile-ui', () => {
  const _React = require('react');

  return {
    MultiValuePicker: props => _React.createElement('MultiValuePicker', props),
    TagList: props => _React.createElement('TagList', props),
    useThemeColor: () => mockColors,
  };
});
jest.mock('../../src/forms', () => ({fetchData: jest.fn()}));
jest.mock('../../src/forms/studio/api.helpers', () => ({
  fetchData: jest.fn(),
  fetchModelFields: jest.fn(),
}));
jest.mock('../../src/i18n', () => {
  const mockI18n = {t: key => key};
  return {useTranslator: () => mockI18n};
});

const MODEL = 'com.axelor.apps.base.db.Partner';
const PARTNERS = [
  {id: 1, fullName: 'T0001 - APOLLO', version: 4},
  {id: 2, fullName: 'T0002 - MICHEL Loic', version: 1},
  {id: 3, fullName: 'T0003 - GARCIA', version: 2},
];

describe('CustomTagList', () => {
  const onChange = jest.fn();

  const baseProps = {
    title: 'Partners',
    targetModel: MODEL,
    item: {targetModel: MODEL, domain: 'self.isCustomer = true'},
    defaultValue: [
      {id: 1, fullName: 'T0001 - APOLLO'},
      {id: 2, fullName: 'T0002 - MICHEL Loic'},
    ],
    onChange,
    readonly: false,
  };

  const setup = async overrideProps => {
    let tree;

    await act(async () => {
      tree = renderer.create(
        <CustomTagList {...baseProps} {...overrideProps} />,
      );
    });

    return tree;
  };

  const getPicker = tree => tree.root.findByType('MultiValuePicker').props;

  const getTitles = tree => getPicker(tree).defaultItems.map(_i => _i.title);

  const search = (tree, options) =>
    act(async () => {
      getPicker(tree).fetchData(options);
    });

  beforeEach(() => {
    jest.clearAllMocks();
    fetchModelFields.mockResolvedValue(['fullName']);
    searchData.mockResolvedValue(PARTNERS);
    fetchData.mockImplementation(({criteria}) =>
      Promise.resolve(PARTNERS.filter(_p => criteria[0].value.includes(_p.id))),
    );
  });

  describe('names', () => {
    it('shows the saved names without a request', async () => {
      const tree = await setup();

      expect(getTitles(tree)).toEqual([
        'T0001 - APOLLO',
        'T0002 - MICHEL Loic',
      ]);
      expect(fetchData).not.toHaveBeenCalled();
    });

    it('requests only the names of the values saved with their id', async () => {
      const tree = await setup({defaultValue: [PARTNERS[0], {id: 2}]});

      expect(fetchData).toHaveBeenCalledTimes(1);
      expect(fetchData).toHaveBeenCalledWith({
        modelName: MODEL,
        criteria: [{fieldName: 'id', operator: 'in', value: [2]}],
        searchFields: ['fullName'],
        numberElementsByPage: 1,
      });
      expect(getTitles(tree)).toEqual([
        'T0001 - APOLLO',
        'T0002 - MICHEL Loic',
      ]);
    });

    it('requests all the missing names at once, not only a first page', async () => {
      const defaultValue = Array.from({length: 12}, (_, idx) => ({
        id: idx + 1,
      }));

      await setup({defaultValue});

      expect(fetchData).toHaveBeenCalledTimes(1);
      expect(fetchData).toHaveBeenCalledWith(
        expect.objectContaining({numberElementsByPage: 12}),
      );
    });

    it('keeps the value, shown by its id, when its name cannot be loaded', async () => {
      fetchData.mockRejectedValue(new Error('refused'));

      const tree = await setup({defaultValue: [{id: 2}]});

      expect(getTitles(tree)).toEqual(['2']);
    });

    it('uses the name field of the model', async () => {
      fetchModelFields.mockResolvedValue(['code']);

      const tree = await setup({defaultValue: [{id: 8, code: 'ABC'}]});

      expect(getTitles(tree)).toEqual(['ABC']);
    });

    it('shows no value and sends no request when the field is empty', async () => {
      const tree = await setup({defaultValue: undefined});

      expect(getPicker(tree).defaultItems).toEqual([]);
      expect(fetchData).not.toHaveBeenCalled();
    });
  });

  describe('search', () => {
    it('searches the target model with the domain of the field', async () => {
      const tree = await setup();

      await search(tree, {page: 0, searchValue: 'gar'});

      expect(searchData).toHaveBeenCalledWith({
        page: 0,
        searchValue: 'gar',
        modelName: MODEL,
        domain: 'self.isCustomer = true',
        searchFields: ['fullName'],
      });
      expect(getPicker(tree).listItems.map(_i => _i.title)).toEqual(
        PARTNERS.map(_p => _p.fullName),
      );
    });

    it('adds the next page to the list, until an empty one', async () => {
      const tree = await setup();

      searchData.mockResolvedValueOnce([PARTNERS[0]]);
      await search(tree, {page: 0});
      searchData.mockResolvedValueOnce([PARTNERS[1]]);
      await search(tree, {page: 1});

      expect(getPicker(tree).listItems).toHaveLength(2);
      expect(getPicker(tree).isListEnd).toBe(false);

      searchData.mockResolvedValueOnce([]);
      await search(tree, {page: 2});

      expect(getPicker(tree).listItems).toHaveLength(2);
      expect(getPicker(tree).isListEnd).toBe(true);
    });

    it('sends one request at a time while the list opens', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      await search(tree, {page: 0, searchValue: null});
      await search(tree, {page: 1});
      await search(tree, {page: 0});

      expect(searchData).toHaveBeenCalledTimes(1);

      await act(async () => answers[0]([PARTNERS[0]]));
      await search(tree, {page: 2});
      await act(async () => answers[1]([PARTNERS[1]]));

      expect(searchData.mock.calls.map(([_args]) => _args.page)).toEqual([
        0, 1,
      ]);
      expect(getPicker(tree).listItems.map(_i => _i.key)).toEqual([1, 2]);
      expect(getPicker(tree).loadingList).toBe(false);
    });

    it('loads the next page asked while the first one was loading', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      // The list reports its end once: it does not ask for this page again
      await search(tree, {page: 0});
      await search(tree, {page: 1});
      await act(async () => answers[0]([PARTNERS[0]]));

      expect(searchData.mock.calls.map(([_args]) => _args.page)).toEqual([
        0, 1,
      ]);

      await act(async () => answers[1]([PARTNERS[1]]));

      expect(getPicker(tree).listItems.map(_i => _i.key)).toEqual([1, 2]);
      expect(searchData).toHaveBeenCalledTimes(2);
    });

    it('does not load the next page of an empty list', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      await search(tree, {page: 0});
      await search(tree, {page: 1});
      await act(async () => answers[0]([]));

      expect(searchData).toHaveBeenCalledTimes(1);
      expect(getPicker(tree).isListEnd).toBe(true);
    });

    it('forgets the next page when a new search starts', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      await search(tree, {page: 0});
      await search(tree, {page: 1});
      await search(tree, {page: 0, searchValue: 'ap'});
      await act(async () => answers.forEach(_answer => _answer([PARTNERS[0]])));

      expect(searchData).toHaveBeenCalledTimes(2);
    });

    it('requests the first page again once it was received', async () => {
      const tree = await setup();

      await search(tree, {page: 0});
      await search(tree, {page: 0});

      expect(searchData).toHaveBeenCalledTimes(2);
    });

    it('ignores the answer of an older search that comes back last', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      await search(tree, {page: 0, searchValue: 'a'});
      await search(tree, {page: 0, searchValue: 'ap'});
      await act(async () => answers[1]([PARTNERS[0]]));
      await act(async () => answers[0](PARTNERS));

      expect(getPicker(tree).listItems.map(_i => _i.key)).toEqual([1]);
    });

    it('can load more after the first page was requested again', async () => {
      const answers = [];
      searchData.mockImplementation(
        () => new Promise(resolve => answers.push(resolve)),
      );
      const tree = await setup();

      await search(tree, {page: 0});
      await act(async () => answers[0]([PARTNERS[0]]));
      await search(tree, {page: 1});
      await search(tree, {page: 0});
      await act(async () => answers.forEach(_answer => _answer([PARTNERS[0]])));

      expect(getPicker(tree).moreLoading).toBe(false);
      expect(getPicker(tree).listItems).toHaveLength(1);
    });

    describe('when a request fails', () => {
      let now;

      beforeEach(() => {
        now = 100000;
        jest.spyOn(Date, 'now').mockImplementation(() => now);
      });

      afterEach(() => {
        Date.now.mockRestore();
      });

      const getState = tree => {
        const {listItems, isListEnd, loadingList, moreLoading} =
          getPicker(tree);
        return {
          keys: listItems.map(_i => _i.key),
          isListEnd,
          isLoading: loadingList || moreLoading,
        };
      };

      it('keeps the loaded records and does not end the list', async () => {
        const tree = await setup();

        searchData.mockResolvedValueOnce([PARTNERS[0]]);
        await search(tree, {page: 0});
        searchData.mockRejectedValueOnce(new Error('network'));
        await search(tree, {page: 1});

        expect(getState(tree)).toEqual({
          keys: [1],
          isListEnd: false,
          isLoading: false,
        });
      });

      it('requests the failed page again, then the next ones', async () => {
        const tree = await setup();

        searchData.mockResolvedValueOnce([PARTNERS[0]]);
        await search(tree, {page: 0});
        searchData.mockRejectedValueOnce(new Error('network'));
        await search(tree, {page: 1});

        now += 1000;
        // The list counts its requests, whatever their result
        searchData.mockResolvedValueOnce([PARTNERS[1]]);
        await search(tree, {page: 2});
        searchData.mockResolvedValueOnce([]);
        await search(tree, {page: 3});

        expect(searchData.mock.calls.map(([_args]) => _args.page)).toEqual([
          0, 1, 1, 2,
        ]);
        expect(getState(tree)).toEqual({
          keys: [1, 2],
          isListEnd: true,
          isLoading: false,
        });
      });

      it('does not request again right after the failure', async () => {
        const tree = await setup();

        searchData.mockResolvedValueOnce([PARTNERS[0]]);
        await search(tree, {page: 0});
        searchData.mockRejectedValueOnce(new Error('network'));
        await search(tree, {page: 1});
        now += 999;
        await search(tree, {page: 2});

        expect(searchData).toHaveBeenCalledTimes(2);
      });

      it('stops when the first page fails, and can be refreshed', async () => {
        const tree = await setup();

        searchData.mockRejectedValueOnce(new Error('network'));
        await search(tree, {page: 0});

        expect(getState(tree)).toEqual({
          keys: [],
          isListEnd: true,
          isLoading: false,
        });

        searchData.mockResolvedValueOnce([PARTNERS[0]]);
        await search(tree, {page: 0});

        expect(getState(tree)).toEqual({
          keys: [1],
          isListEnd: false,
          isLoading: false,
        });
      });

      it('lets the list ask for more while the refresh after a failure loads', async () => {
        const tree = await setup();

        searchData.mockRejectedValueOnce(new Error('network'));
        await search(tree, {page: 0});

        searchData.mockImplementationOnce(() => new Promise(() => {}));
        await search(tree, {page: 0});

        // The list asks for the next page only when it is not ended
        expect(getPicker(tree).isListEnd).toBe(false);
      });
    });

    it('works with a target model only', async () => {
      const tree = await setup({item: undefined});

      await search(tree, {page: 0});

      expect(searchData).toHaveBeenCalledWith(
        expect.objectContaining({modelName: MODEL}),
      );
    });
  });

  describe('change', () => {
    it('saves the id and the name of the records only', async () => {
      const tree = await setup();
      await search(tree, {page: 0});
      const {defaultItems, listItems, onValueChange} = getPicker(tree);

      onValueChange([...defaultItems, listItems[2]]);

      expect(onChange).toHaveBeenCalledWith([
        {id: 1, fullName: 'T0001 - APOLLO'},
        {id: 2, fullName: 'T0002 - MICHEL Loic'},
        {id: 3, fullName: 'T0003 - GARCIA'},
      ]);
    });

    it('completes the values saved with their id only', async () => {
      const tree = await setup({defaultValue: [{id: 1}, {id: 2}]});
      const {defaultItems, onValueChange} = getPicker(tree);

      onValueChange([defaultItems[1]]);

      expect(onChange).toHaveBeenCalledWith([
        {id: 2, fullName: 'T0002 - MICHEL Loic'},
      ]);
    });

    it('never drops a value whose name is unknown', async () => {
      fetchData.mockResolvedValue([]);
      const tree = await setup({defaultValue: [{id: 99}]});
      await search(tree, {page: 0});
      const {defaultItems, listItems, onValueChange} = getPicker(tree);

      onValueChange([...defaultItems, listItems[0]]);

      expect(onChange).toHaveBeenCalledWith([
        {id: 99},
        {id: 1, fullName: 'T0001 - APOLLO'},
      ]);
    });

    it('sends an empty list when the last value is removed', async () => {
      const tree = await setup();

      getPicker(tree).onValueChange([]);

      expect(onChange).toHaveBeenCalledWith([]);
    });
  });

  it('can be hidden then shown when called as a function, like in Field', async () => {
    const Field = ({hidden}) => {
      React.useState();
      return hidden ? null : CustomTagList(baseProps);
    };
    let tree;

    await act(async () => {
      tree = renderer.create(<Field hidden={true} />);
    });
    await act(async () => tree.update(<Field hidden={false} />));
    await act(async () => tree.update(<Field hidden={true} />));
    await act(async () => tree.update(<Field hidden={false} />));

    expect(getTitles(tree)).toHaveLength(2);
  });

  describe('read-only', () => {
    it('shows the values in a tag list, without the picker', async () => {
      const tree = await setup({readonly: true});

      expect(tree.root.findAllByType('MultiValuePicker')).toHaveLength(0);
      expect(
        tree.root.findByType('TagList').props.tags.map(_tag => _tag.title),
      ).toEqual(['T0001 - APOLLO', 'T0002 - MICHEL Loic']);
    });

    it('shows the field, with its empty message, when it has no value', async () => {
      const tree = await setup({readonly: true, defaultValue: undefined});
      const tagList = tree.root.findByType('TagList').props;

      expect(tagList.tags).toEqual([]);
      expect(tagList.hideIfNull).toBe(false);
      expect(tagList.title).toBe('Partners');
    });
  });
});
