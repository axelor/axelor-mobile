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

import React, {useCallback, useRef, useState} from 'react';
import {AutoCompleteSearch} from '@axelor/aos-mobile-ui';
import {useTranslator} from '@axelor/aos-mobile-core';
import {searchAddressApi} from '../../../api';

interface AddressSearchBarProps {
  style?: any;
  title?: string;
  defaultValue?: any;
  onChange?: (address: any) => void;
  required?: boolean;
  readonly?: boolean;
  /* Addresses already linked to the partner, not offered again. */
  excludedAddressIds?: number[];
  onPickChange?: (isPicked: boolean) => void;
}

const displayAddress = (address: any) => address?.fullName;

/* Picks an existing address: the list follows the typed text and an address
   is only selected on tap. Only the answer to the last search is kept, so a
   slower answer to an older search never replaces the list. */
const AddressSearchBarAux = ({
  style,
  title,
  defaultValue,
  onChange,
  required,
  readonly,
  excludedAddressIds,
  onPickChange,
}: AddressSearchBarProps) => {
  const I18n = useTranslator();

  const handleChange = useCallback(
    (address: any) => {
      onChange?.(address);
      onPickChange?.(address != null);
    },
    [onChange, onPickChange],
  );

  const [addressList, setAddressList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [isListEnd, setIsListEnd] = useState(false);

  const lastRequest = useRef(0);

  const searchAddress = useCallback(
    ({page = 0, searchValue}: {page?: number; searchValue?: string}) => {
      const request = ++lastRequest.current;
      const isFirstPage = page == null || page === 0;

      if (isFirstPage) {
        setLoading(true);
      } else {
        setMoreLoading(true);
      }

      searchAddressApi({searchValue, excludedIds: excludedAddressIds, page})
        .then((res: any) => {
          if (request !== lastRequest.current) {
            return;
          }

          const data = Array.isArray(res?.data?.data) ? res.data.data : [];

          if (isFirstPage) {
            setAddressList(data);
            setIsListEnd(false);
          } else if (data.length > 0) {
            setAddressList(_current => [..._current, ...data]);
            setIsListEnd(false);
          } else {
            setIsListEnd(true);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (request === lastRequest.current) {
            setLoading(false);
            setMoreLoading(false);
          }
        });
    },
    [excludedAddressIds],
  );

  return (
    <AutoCompleteSearch
      style={style}
      title={title}
      objectList={addressList}
      value={defaultValue}
      required={required}
      readonly={readonly}
      onChangeValue={handleChange}
      fetchData={searchAddress}
      displayValue={displayAddress}
      placeholder={title}
      showDetailsPopup={true}
      loadingList={loading}
      moreLoading={moreLoading}
      isListEnd={isListEnd}
      selectLastItem={false}
      translator={I18n.t}
    />
  );
};

/* Form custom components are called as functions: the hooks live in the Aux
   component. */
const AddressSearchBar = (props: AddressSearchBarProps) => (
  <AddressSearchBarAux {...props} />
);

export default AddressSearchBar;
