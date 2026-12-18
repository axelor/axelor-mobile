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

import {useCallback, useEffect, useRef, useState} from 'react';
import {
  fetchModelFields,
  fetchData,
} from '../../../../forms/studio/api.helpers';

const RETRY_DELAY = 1000;

/**
 * Searches the records of the target model of a custom field, page by page.
 */
export const useRecordSearch = (targetModel: string, domain?: string) => {
  const [searchFields, setSearchFields] = useState<string[] | undefined>();
  const [loading, setLoading] = useState<boolean>(false);
  const [moreLoading, setMoreLoading] = useState<boolean>(false);
  const [isListEnd, setIsListEnd] = useState<boolean>(false);
  const [data, setData] = useState<any[]>([]);

  const pendingRequest = useRef<{key: string} | null>(null);
  const nextPage = useRef(0);
  const isNextPageAsked = useRef(false);
  const lastFailure = useRef(0);

  useEffect(() => {
    fetchModelFields({modelName: targetModel}).then(setSearchFields);
  }, [targetModel]);

  const searchDataAPI = useCallback(
    ({page = 0, searchValue}: {page?: number; searchValue?: string}) => {
      if (searchFields == null) return;

      // The list only counts its requests: the page to load is tracked here, so
      // that a failed page is requested again
      const requestedPage = page === 0 ? 0 : nextPage.current;
      const key = [targetModel, domain, searchValue, requestedPage].join('#');

      if (page === 0) {
        // The list asks for its first page twice when it opens
        if (pendingRequest.current?.key === key) return;

        nextPage.current = 0;
        isNextPageAsked.current = false;
        lastFailure.current = 0;
        // An ended list does not ask for its next page
        setIsListEnd(false);
      } else if (pendingRequest.current != null) {
        // The list reports its end only once for the same content: this page is
        // requested when the first one is received
        isNextPageAsked.current = true;
        return;
      } else if (Date.now() - lastFailure.current < RETRY_DELAY) {
        // The end of the list is reached again as soon as a page fails
        return;
      }

      const request = {key};
      pendingRequest.current = request;
      setLoading(requestedPage === 0);
      setMoreLoading(requestedPage > 0);

      // The answer of a previous search must not change the current list
      const handleAnswer = (callback: () => void) => {
        if (pendingRequest.current !== request) return;

        pendingRequest.current = null;
        setLoading(false);
        setMoreLoading(false);
        callback();
      };

      const addRecords = (records: any[]) => {
        setData(_current =>
          requestedPage === 0 ? records : [..._current, ...records],
        );
        setIsListEnd(records.length === 0);
      };

      fetchData({
        page: requestedPage,
        searchValue,
        modelName: targetModel,
        domain,
        searchFields,
      }).then(
        _data =>
          handleAnswer(() => {
            nextPage.current = requestedPage + 1;
            addRecords(_data ?? []);

            if (
              requestedPage === 0 &&
              isNextPageAsked.current &&
              _data?.length > 0
            ) {
              searchDataAPI({page: 1, searchValue});
            }
          }),
        () =>
          handleAnswer(() => {
            lastFailure.current = Date.now();
            // Without any record, the list asks for more by itself: stop it
            if (requestedPage === 0) addRecords([]);
          }),
      );
    },
    [domain, searchFields, targetModel],
  );

  return {searchFields, data, loading, moreLoading, isListEnd, searchDataAPI};
};
