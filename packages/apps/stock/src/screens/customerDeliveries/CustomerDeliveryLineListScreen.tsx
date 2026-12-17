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

import React, {useCallback, useState, useMemo} from 'react';
import {ChipSelect, Screen, useThemeColor} from '@axelor/aos-mobile-ui';
import {
  SearchListView,
  useSelector,
  useTranslator,
} from '@axelor/aos-mobile-core';
import {
  CustomerDeliveryLineActionCard,
  StockMoveHeader,
} from '../../components';
import {fetchCustomerDeliveryLines} from '../../features/customerDeliveryLineSlice';
import {
  StockMove as StockMoveType,
  StockMoveLine,
  LineVerification,
} from '../../types';
import {useCustomerLinesWithRacks, useLineHandler} from '../../hooks';
import {displayLine} from '../../utils/displayers';

const scanKey = 'trackingNumber-or-product_customer-delivery-line-list';
const massScanKey = 'customer-delivery-line_mass-scan';

const CustomerDeliveryLineListScreen = ({route}: any) => {
  const {customerDelivery} = route?.params ?? {};
  const Colors = useThemeColor();
  const I18n = useTranslator();
  const {showLine} = useLineHandler();

  const {customerDeliveryLineList, totalNumberLines} =
    useCustomerLinesWithRacks(customerDelivery);
  const {
    loadingCDLinesList,
    moreLoading,
    isListEnd,
    customerDeliveryLineList: storeLineList,
  } = useSelector(state => state.customerDeliveryLine);

  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [selectedStatus, setSelectedStatus] = useState<any[]>([]);

  const handleShowLine = useCallback(
    (item: any, skipVerification: boolean | undefined = undefined) => {
      showLine({
        move: customerDelivery,
        line: item,
        skipVerification,
        type: LineVerification.type.outgoing as any,
      });
    },
    [customerDelivery, showLine],
  );

  const handleLineSearch = (item: any) => {
    handleShowLine(item, true);
  };

  const sliceFunctionData = useMemo(
    () => ({
      customerDeliveryId: customerDelivery.id,
      refreshKey,
    }),
    [customerDelivery.id, refreshKey],
  );

  const filterOnStatus = useCallback(
    (list: any[]) => {
      if (!Array.isArray(list) || list.length === 0) {
        return [];
      }

      if (!Array.isArray(selectedStatus) || selectedStatus.length === 0) {
        return list;
      }

      return list.filter(item => {
        return selectedStatus.find(
          _status =>
            _status?.key ===
            StockMoveLine.getStockMoveLineStatus(item, customerDelivery),
        );
      });
    },
    [customerDelivery, selectedStatus],
  );

  const filteredList = useMemo(
    () => filterOnStatus(customerDeliveryLineList),
    [filterOnStatus, customerDeliveryLineList],
  );

  return (
    <Screen removeSpaceOnTop={true}>
      <SearchListView
        list={filteredList}
        loading={loadingCDLinesList}
        moreLoading={moreLoading}
        isListEnd={isListEnd}
        sliceFunction={fetchCustomerDeliveryLines}
        sliceFunctionData={sliceFunctionData}
        onChangeSearchValue={handleLineSearch}
        displaySearchValue={displayLine}
        searchPlaceholder={I18n.t('Stock_SearchLine')}
        scanKeySearch={scanKey}
        isHideableSearch
        fixedItems={
          <StockMoveHeader
            reference={customerDelivery.stockMoveSeq}
            status={customerDelivery.statusSelect}
            date={
              customerDelivery
                ? StockMoveType.getStockMoveDate(
                    customerDelivery.statusSelect,
                    customerDelivery,
                  )
                : null
            }
            availability={customerDelivery.availableStatusSelect}
            showMassScanner
            massScanData={{
              scanKey: massScanKey,
              stockMoveId: customerDelivery.id,
              totalLines: totalNumberLines,
              lines: storeLineList,
              handleShowLine: handleShowLine,
              onRefresh: () => setRefreshKey(_current => _current + 1),
            }}
          />
        }
        chipComponent={
          <ChipSelect
            mode="switch"
            onChangeValue={chiplist => setSelectedStatus(chiplist)}
            selectionItems={
              StockMoveLine.getStockMoveLineStatusItems(I18n, Colors) as any
            }
          />
        }
        renderListItem={({item}) => (
          <CustomerDeliveryLineActionCard
            customerDeliveryLine={item}
            handleShowLine={handleShowLine}
          />
        )}
      />
    </Screen>
  );
};

export default CustomerDeliveryLineListScreen;
