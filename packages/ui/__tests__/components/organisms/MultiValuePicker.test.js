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
import {Keyboard} from 'react-native';
import {MultiValuePicker} from '@axelor/aos-mobile-ui';
import {getDefaultThemeColors, setup} from '../../tools';
import {fireEvent, within} from '@testing-library/react-native';

describe('MultiValuePicker Component', () => {
  const Colors = getDefaultThemeColors();

  const ITEMS = [
    {color: Colors.primaryColor, title: 'Item 1', key: '1'},
    {color: Colors.cautionColor, title: 'Item 2', key: '2'},
    {color: Colors.errorColor, title: 'Item 3', key: '3'},
  ];

  const setupMultiValuePicker = overrideProps =>
    setup({
      Component: MultiValuePicker,
      baseProps: {listItems: ITEMS},
      overrideProps,
    });

  beforeEach(() => {
    jest
      .spyOn(Keyboard, 'addListener')
      .mockImplementation(() => ({remove: jest.fn()}));
  });

  it('renders without crashing', () => {
    const {getByTestId} = setupMultiValuePicker();

    expect(getByTestId('multiValuePickerContainer')).toBeTruthy();
  });

  it('should give listItems to SelectionContainer', () => {
    const {queryAllByTestId, getAllByTestId, getByTestId, props} =
      setupMultiValuePicker();

    expect(queryAllByTestId('selectionItemTouchable').length).toBe(0);

    fireEvent.press(getByTestId('multiValuePickerButtonTouchable'));

    expect(getAllByTestId('selectionItemTouchable').length).toBe(
      props.listItems.length,
    );
  });

  it('should display the placeholder if provided and no value is selected', () => {
    const {getByText, props} = setupMultiValuePicker({
      placeholder: 'Select items',
    });

    expect(getByText(props.placeholder)).toBeTruthy();
  });

  it('should render correctly default values', () => {
    const {getAllByTestId, props} = setupMultiValuePicker({
      defaultItems: [ITEMS[0]],
    });

    const _badgeElts = getAllByTestId('multiValuePickerBadge');

    expect(_badgeElts.length).toBe(props.defaultItems.length);

    props.defaultItems.forEach((_i, idx) => {
      expect(within(_badgeElts.at(idx)).getByText(_i.title)).toBeTruthy();
      expect(_badgeElts.at(idx)).toHaveStyle({
        backgroundColor: _i.color.background_light,
      });
    });
  });

  it('should call onValueChange with the right args', () => {
    const {getAllByTestId, getByTestId, props} = setupMultiValuePicker({
      onValueChange: jest.fn(),
    });

    fireEvent.press(getByTestId('multiValuePickerButtonTouchable'));

    fireEvent.press(getAllByTestId('selectionItemTouchable').at(0));
    expect(props.onValueChange).toHaveBeenCalledWith([props.listItems[0]]);

    fireEvent.press(getAllByTestId('selectionItemTouchable').at(2));
    expect(props.onValueChange).toHaveBeenCalledWith([
      props.listItems[0],
      props.listItems[2],
    ]);

    fireEvent.press(getAllByTestId('selectionItemTouchable').at(2));
    expect(props.onValueChange).toHaveBeenCalledWith([props.listItems[0]]);

    fireEvent.press(getAllByTestId('multiValuePickerRemoveTouchable').at(0));
    expect(props.onValueChange).toHaveBeenCalledWith([]);
  });

  it('should display a title if provided', () => {
    const {getByText, props} = setupMultiValuePicker({title: 'Title'});

    expect(getByText(props.title)).toBeTruthy();
  });

  it('should render readonly MultiValuePickerButton and SelectionContainer when props is true', () => {
    const {getAllByTestId, getByTestId, queryAllByTestId, props} =
      setupMultiValuePicker({
        defaultItems: [ITEMS[0]],
        onValueChange: jest.fn(),
        readonly: true,
      });

    fireEvent.press(getByTestId('multiValuePickerButtonTouchable'));

    fireEvent.press(getAllByTestId('selectionItemTouchable').at(2));
    expect(props.onValueChange).not.toHaveBeenCalled();

    expect(queryAllByTestId('multiValuePickerRemoveTouchable')).toHaveLength(0);
  });

  it('should apply required styling when props is true', () => {
    const {getByTestId} = setupMultiValuePicker({required: true});

    expect(getByTestId('multiValuePickerButtonTouchable')).toHaveStyle({
      borderColor: Colors.errorColor.background,
    });
  });

  it('should apply custom style to container when provided', () => {
    const {getByTestId, props} = setupMultiValuePicker({style: {width: 200}});

    expect(getByTestId('multiValuePickerContainer')).toHaveStyle(props.style);
  });

  it('should apply custom style to picker when provided', () => {
    const {getByTestId, props} = setupMultiValuePicker({
      pickerStyle: {width: 200},
    });

    expect(getByTestId('multiValuePickerButtonTouchable')).toHaveStyle(
      props.pickerStyle,
    );
  });

  it('should apply custom style to title when provided', () => {
    const {getByText, props} = setupMultiValuePicker({
      title: 'Title',
      styleTxt: {fontSize: 20},
    });

    expect(getByText(props.title)).toHaveStyle(props.styleTxt);
  });

  describe('with a server search', () => {
    const setupSearch = overrideProps =>
      setupMultiValuePicker({
        fetchData: jest.fn(),
        onValueChange: jest.fn(),
        defaultItems: [ITEMS[0]],
        isListEnd: true,
        ...overrideProps,
      });

    const open = ({getByTestId}) =>
      fireEvent.press(getByTestId('multiValuePickerButtonTouchable'));

    it('requests the first page only once the list is opened', () => {
      const view = setupSearch();

      expect(view.props.fetchData).not.toHaveBeenCalled();

      open(view);

      expect(view.props.fetchData).toHaveBeenCalledWith(
        expect.objectContaining({page: 0}),
      );
    });

    it('adds and removes items from the list', () => {
      const view = setupSearch();
      open(view);

      fireEvent.press(view.getByText('Item 2'));
      expect(view.props.onValueChange).toHaveBeenLastCalledWith([
        ITEMS[0],
        ITEMS[1],
      ]);

      fireEvent.press(view.getAllByText('Item 1').at(-1));
      expect(view.props.onValueChange).toHaveBeenLastCalledWith([]);
    });

    it('closes the list with the OK button and keeps the selection', () => {
      const view = setupSearch();
      open(view);

      fireEvent.press(view.getByText('Item 2'));
      fireEvent.press(view.getByText('OK'));

      expect(view.queryByTestId('scrollListContainer')).toBeNull();
      expect(view.props.onValueChange).toHaveBeenCalledTimes(1);
      expect(view.props.onValueChange).toHaveBeenCalledWith([
        ITEMS[0],
        ITEMS[1],
      ]);
    });

    it('does not select the only result of a search by itself', () => {
      const view = setupSearch({listItems: [ITEMS[1]]});
      open(view);

      expect(view.props.onValueChange).not.toHaveBeenCalled();
    });

    it('follows defaultItems when they change', () => {
      const {rerender, getAllByTestId} = setupSearch();

      rerender({defaultItems: [ITEMS[1], ITEMS[2]]});

      const _badgeElts = getAllByTestId('multiValuePickerBadge');
      expect(_badgeElts).toHaveLength(2);
      expect(within(_badgeElts.at(0)).getByText('Item 2')).toBeTruthy();
    });

    it('does not open the list when readonly is true', () => {
      const view = setupSearch({readonly: true});
      open(view);

      expect(view.props.fetchData).not.toHaveBeenCalled();
    });
  });
});
