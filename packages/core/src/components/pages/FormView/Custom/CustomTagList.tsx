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

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StyleSheet} from 'react-native';
import {MultiValuePicker, TagList, useThemeColor} from '@axelor/aos-mobile-ui';
import {customComponentOptions, fetchData} from '../../../../forms';
import {useTranslator} from '../../../../i18n';
import {useRecordSearch} from './useRecordSearch';

interface props extends customComponentOptions {
  item?: any;
  targetModel?: string;
}

const CustomTagListAux = ({
  style,
  title,
  defaultValue,
  onChange,
  required,
  readonly,
  item,
  targetModel,
}: props) => {
  const Colors = useThemeColor();
  const I18n = useTranslator();

  const {searchFields, data, loading, moreLoading, isListEnd, searchDataAPI} =
    useRecordSearch(targetModel, item?.domain);

  const [names, setNames] = useState<{[id: number]: string}>({});

  const nameField = searchFields?.[0];

  const getName = useCallback(
    (record: any) =>
      record[nameField ?? 'fullName'] ?? record.fullName ?? record.name,
    [nameField],
  );

  // Values saved with their id only: their names have to be requested
  const unnamedIds = useMemo(
    () =>
      (defaultValue ?? [])
        .filter((_value: any) => getName(_value) == null)
        .map(({id}: {id: number}) => id),
    [defaultValue, getName],
  );

  useEffect(() => {
    if (targetModel == null || nameField == null || unnamedIds.length === 0) {
      return;
    }

    let isCancelled = false;

    fetchData({
      modelName: targetModel,
      criteria: [{fieldName: 'id', operator: 'in', value: unnamedIds}],
      searchFields: [nameField],
      numberElementsByPage: unnamedIds.length,
    })
      .then((res: any[]) => {
        if (isCancelled) return;

        setNames(
          Object.fromEntries(
            (res ?? []).map(_record => [_record.id, getName(_record)]),
          ),
        );
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [getName, nameField, targetModel, unnamedIds]);

  const toItem = useCallback(
    (record: any) => {
      const name = getName(record) ?? names[record.id];

      return {
        key: record.id,
        title: name ?? `${record.id}`,
        color: Colors.infoColor,
        name,
      };
    },
    [Colors.infoColor, getName, names],
  );

  const selectedItems = useMemo(
    () => (defaultValue ?? []).map(toItem),
    [defaultValue, toItem],
  );

  const listItems = useMemo(() => data.map(toItem), [data, toItem]);

  const handleChange = useCallback(
    (items: any[]) =>
      onChange(
        items.map(({key, name}) =>
          name == null || nameField == null
            ? {id: key}
            : {id: key, [nameField]: name},
        ),
      ),
    [nameField, onChange],
  );

  if (readonly) {
    return (
      <TagList
        style={[styles.readonly, style]}
        tags={selectedItems}
        title={title}
        hideIfNull={false}
        translator={I18n.t}
      />
    );
  }

  return (
    <MultiValuePicker
      style={style}
      title={title}
      placeholder={title}
      defaultItems={selectedItems}
      listItems={listItems}
      onValueChange={handleChange}
      required={required}
      fetchData={searchDataAPI}
      loadingList={loading}
      moreLoading={moreLoading}
      isListEnd={isListEnd}
      translator={I18n.t}
    />
  );
};

// The form calls this component as a function: without this wrapper, its hooks
// would belong to the field, which crashes when the field is hidden or shown
const CustomTagList = (props: props) => {
  return <CustomTagListAux {...props} />;
};

const styles = StyleSheet.create({
  readonly: {
    marginBottom: 10,
  },
});

export default CustomTagList;
