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
import {AutoCompleteSearch} from '@axelor/aos-mobile-ui';
import {customComponentOptions} from '../../../../forms/types';
import {useRecordSearch} from './useRecordSearch';

interface props extends customComponentOptions {
  item?: any;
  showTitle?: boolean;
  oneFilter?: boolean;
}

const CustomSearchBarAux = ({
  item,
  style,
  title,
  defaultValue,
  onChange,
  required,
  readonly,
  showTitle = true,
  oneFilter = true,
}: props) => {
  const {searchFields, data, loading, moreLoading, isListEnd, searchDataAPI} =
    useRecordSearch(item.targetModel, item.domain);

  return (
    <AutoCompleteSearch
      style={style}
      title={showTitle ? title : undefined}
      objectList={data}
      value={defaultValue}
      required={required}
      readonly={readonly}
      onChangeValue={onChange}
      fetchData={searchDataAPI}
      displayValue={(_item: any) =>
        Array.isArray(searchFields) && searchFields.length > 0
          ? _item[searchFields[0]]
          : (_item.fullName ?? _item.name)
      }
      placeholder={title}
      showDetailsPopup={true}
      loadingList={loading}
      moreLoading={moreLoading}
      isListEnd={isListEnd}
      oneFilter={oneFilter}
    />
  );
};

const CustomSearchBar = (props: props) => {
  return <CustomSearchBarAux {...props} />;
};

export default CustomSearchBar;
