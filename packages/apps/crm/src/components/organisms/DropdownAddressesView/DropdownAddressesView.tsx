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
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {
  handlerApiCall,
  showToastMessage,
  useDispatch,
  usePermitted,
  useSelector,
  useTranslator,
} from '@axelor/aos-mobile-core';
import {Icon, Text, useThemeColor} from '@axelor/aos-mobile-ui';
import {
  AddressListCard,
  ContactInfoAlert,
  ContactInfoType,
} from '../../molecules';
import {fetchPartnerAddresses} from '../../../features/partnerSlice';
import {getAddressApi, linkPartnerAddressApi} from '../../../api';

interface DropdownAddressesViewProps {
  partnerId: number;
  partnerVersion: number;
  refreshContactInfos: () => void;
}

const DropdownAddressesView = ({
  partnerId,
  partnerVersion,
  refreshContactInfos,
}: DropdownAddressesViewProps) => {
  const I18n = useTranslator();
  const Colors = useThemeColor();
  /* Same rules as the ERP partner form: a new partner address on a writable
     partner, pointing to a typed address (Address create) or, when addresses
     are shared (App Base), to a picked one. */
  const {canCreate: canCreatePartnerAddress} = usePermitted({
    modelName: 'com.axelor.apps.base.db.PartnerAddress',
  });
  const {canCreate: canCreateAddress, hidden: addressHidden} = usePermitted({
    modelName: 'com.axelor.apps.base.db.Address',
  });
  const {readonly: partnerReadonly} = usePermitted({
    modelName: 'com.axelor.apps.base.db.Partner',
  });
  const {base: appBase} = useSelector(state => state.appConfig);
  const canPickAddress = appBase?.isSharedAddress === true;
  const canCreate =
    canCreatePartnerAddress &&
    !partnerReadonly &&
    !addressHidden &&
    (canPickAddress || canCreateAddress);
  const dispatch = useDispatch();

  const [isVisible, setIsVisible] = useState(false);

  const {userId} = useSelector((state: any) => state.auth);
  const {partnerAddressList} = useSelector(state => state.partner);

  const linkedAddressIds = useMemo(
    () =>
      (Array.isArray(partnerAddressList) ? partnerAddressList : [])
        .map((_pa: any) => _pa.address?.id)
        .filter((_id: any) => _id != null),
    [partnerAddressList],
  );

  const getState = useCallback(() => ({auth: {userId}}), [userId]);

  const linkAddress = useCallback(
    (addressId: number) =>
      handlerApiCall({
        fetchFunction: linkPartnerAddressApi,
        data: {partnerId, partnerVersion, addressId},
        action: 'Crm_ApiAction_AddAddress',
        getState,
        responseOptions: {showToast: true},
      }),
    [getState, partnerId, partnerVersion],
  );

  /* A picked address is linked as is. A typed one is found or created by the
     server first, and is not linked again if the partner already has it. */
  const addPartnerAddress = useCallback(
    async ({data}: any) => {
      if (data?.existingAddress?.id != null) {
        return linkAddress(data.existingAddress.id);
      }

      const address: any = await handlerApiCall({
        fetchFunction: getAddressApi,
        data: {
          country: data?.country,
          city: data?.city,
          zip: data?.zip,
          streetName: data?.streetName,
        },
        action: 'Crm_ApiAction_AddAddress',
        getState,
        responseOptions: {isArrayResponse: false},
      });

      if (address?.id == null) {
        return;
      }

      if (linkedAddressIds.includes(address.id)) {
        showToastMessage({
          type: 'error',
          position: 'bottom',
          text1: I18n.t('Base_Error'),
          text2: I18n.t('Crm_AddressAlreadyLinked'),
        });
        return;
      }

      return linkAddress(address.id);
    },
    [I18n, getState, linkAddress, linkedAddressIds],
  );

  useEffect(() => {
    dispatch((fetchPartnerAddresses as any)({partnerId}));
  }, [dispatch, partnerId]);

  if (
    (!Array.isArray(partnerAddressList) || partnerAddressList.length === 0) &&
    !canCreate
  ) {
    return (
      <View>
        <Text>{I18n.t('Crm_NoAddressInformation')}</Text>
      </View>
    );
  }

  return (
    <>
      <View>
        {partnerAddressList.map((partnerAddress, index) => (
          <AddressListCard
            partnerId={partnerId}
            partnerVersion={partnerVersion}
            partnerAddress={partnerAddress}
            borderBottom={index !== partnerAddressList.length - 1 || canCreate}
            refreshContactInfos={refreshContactInfos}
            key={index}
          />
        ))}
        {canCreate && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setIsVisible(true)}>
            <Icon
              style={styles.addButtonIcon}
              name="plus-lg"
              color={Colors.secondaryColor.background}
            />
            <Text textColor={Colors.secondaryColor.background}>
              {I18n.t('Base_Add')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <ContactInfoAlert
        title={I18n.t('Crm_Address')}
        contactInfoType={ContactInfoType.type.Address}
        isAddition={true}
        canPickAddress={canPickAddress}
        canTypeAddress={canCreateAddress}
        excludedAddressIds={linkedAddressIds}
        isVisible={isVisible}
        setIsVisible={setIsVisible}
        onUpdate={addPartnerAddress}
        refreshContactInfos={refreshContactInfos}
      />
    </>
  );
};

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  addButtonIcon: {
    marginRight: 5,
  },
});

export default DropdownAddressesView;
