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

import React, {useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Alert} from '@axelor/aos-mobile-ui';
import {
  formConfigsProvider,
  FormView,
  usePermitted,
  useTranslator,
} from '@axelor/aos-mobile-core';
import AddressSearchBar from './AddressSearchBar';
import ContactInfoFormButtons from './ContactInfoFormButtons';
import ContactInfoType from './contactInfoHelper';

const FORM_KEY = 'crm_contactInfoEdit';
const FORM_INPUT_HEIGHT = 62;
const FORM_INPUT_TITLE_HEIGHT = 68;
const FORM_BUTTONS_HEIGHT = 70;

interface ContactInfoAlertProps {
  title: string;
  contact?: any;
  contactInfoType: number;
  isLead?: boolean;
  /* Adds a new partner address: own form, so the edit popups keep theirs. */
  isAddition?: boolean;
  /* The user can only unlink the address: fields locked, no save. */
  isReadonly?: boolean;
  /* Address only: offer existing addresses (Address read). */
  canPickAddress?: boolean;
  /* Address only: allow typing a new address (Address create). */
  canTypeAddress?: boolean;
  /* Addresses already linked to the partner, not offered again. */
  excludedAddressIds?: number[];
  isVisible: boolean;
  setIsVisible: (isVisible: boolean) => void;
  onDelete?: (args: {id: number; version: number}) => Promise<any>;
  onUpdate: (args: {id: number; version: number; data: Object}) => Promise<any>;
  refreshContactInfos: () => void;
}

const clearWhenPicked =
  (fieldName: string) =>
  ({newValue, objectState}: any) =>
    newValue != null ? null : objectState?.[fieldName];

const isEmptyTypedAddress = (data: any) =>
  [data?.streetName, data?.city, data?.zip, data?.country].every(
    _value => _value == null || `${_value}`.trim() === '',
  );

const ContactInfoAlert = ({
  title,
  contact,
  contactInfoType,
  isLead = false,
  isAddition = false,
  isReadonly = false,
  canPickAddress = false,
  canTypeAddress = true,
  excludedAddressIds,
  isVisible,
  setIsVisible,
  onDelete,
  onUpdate,
  refreshContactInfos,
}: ContactInfoAlertProps) => {
  const I18n = useTranslator();
  const {canDelete} = usePermitted({
    modelName: 'com.axelor.apps.base.db.PartnerAddress',
  });

  /* A picked address wins over the typed one: the typed fields are cleared
     and hidden while an address is picked. */
  const [isPicked, setIsPicked] = useState(false);

  useEffect(() => {
    if (!isVisible) {
      setIsPicked(false);
    }
  }, [isVisible]);

  const containerStyle = useMemo(() => {
    let formContainerHeight = 0;
    if (contactInfoType === ContactInfoType.type.Address) {
      const showTypedFields = canTypeAddress && !isPicked;
      formContainerHeight =
        FORM_INPUT_TITLE_HEIGHT *
        ((canPickAddress ? 1 : 0) + (showTypedFields ? 3 : 0));
    } else {
      formContainerHeight = FORM_INPUT_HEIGHT;
    }
    formContainerHeight += FORM_BUTTONS_HEIGHT;

    return [styles.container, {height: formContainerHeight}];
  }, [canPickAddress, canTypeAddress, contactInfoType, isPicked]);

  const contactInfo = useMemo(
    () => ContactInfoType.getContactInfo(contactInfoType, contact),
    [contact, contactInfoType],
  );

  const defaultValue = useMemo(
    () => ({
      ...contact,
      streetName: contact?.address?.streetName,
      city: contact?.address?.city?.name,
      country: contact?.address?.country?.name,
      zip: contact?.address?.zip,
      email: contact?.emailAddress?.address,
      formButtons: {
        displayDeleteButton: canDelete && !!onDelete,
        displayConfirmButton: !isReadonly,
        onDeleteButtonPress: () => {
          setIsVisible(false);
          onDelete?.({
            id: contactInfo.id,
            version: contactInfo.version,
          }).then(refreshContactInfos);
        },
        isConfirmDisabled: data =>
          contactInfoType === ContactInfoType.type.Address &&
          canPickAddress &&
          data?.existingAddress?.id == null &&
          (!canTypeAddress || isEmptyTypedAddress(data)),
        onConfirmButtonPress: data => {
          setIsVisible(false);
          onUpdate({
            id: contactInfo.id,
            version: contactInfo.version,
            data,
          }).then(refreshContactInfos);
        },
      },
    }),
    [
      canDelete,
      isReadonly,
      canPickAddress,
      canTypeAddress,
      contact,
      contactInfo.id,
      contactInfo.version,
      contactInfoType,
      onDelete,
      onUpdate,
      refreshContactInfos,
      setIsVisible,
    ],
  );

  const formKey = useMemo(
    () =>
      `${FORM_KEY}_${contactInfoType}${isAddition ? '_addition' : ''}${
        isReadonly ? '_readonly' : ''
      }`,
    [contactInfoType, isAddition, isReadonly],
  );

  useEffect(() => {
    const hideTypedField = ({objectState}: any) =>
      contactInfoType !== ContactInfoType.type.Address ||
      !canTypeAddress ||
      objectState?.existingAddress != null;

    formConfigsProvider.registerForm(
      formKey,
      {
        panels: {
          header: {
            direction: 'row',
            colSpan: 12,
          },
          headerLeft: {
            direction: 'column',
            colSpan: 6,
            parent: 'header',
          },
          headerRight: {
            direction: 'column',
            colSpan: 6,
            parent: 'header',
          },
        },
        fields: {
          existingAddress: {
            titleKey: 'Crm_ExistingAddress',
            type: 'object',
            widget: 'custom',
            customComponent: AddressSearchBar,
            options: {excludedAddressIds, onPickChange: setIsPicked},
            requiredIf: () => !canTypeAddress,
            hideIf: () =>
              contactInfoType !== ContactInfoType.type.Address ||
              !canPickAddress,
          },
          streetName: {
            titleKey: 'Crm_StreetName',
            type: 'string',
            hideIf: hideTypedField,
            readonly: isReadonly,
            dependsOn: {existingAddress: clearWhenPicked('streetName')},
          },
          city: {
            titleKey: 'Crm_City',
            type: 'string',
            hideIf: hideTypedField,
            readonly: isReadonly,
            dependsOn: {existingAddress: clearWhenPicked('city')},
            parentPanel: 'headerLeft',
            options: {style: styles.headerLeft},
          },
          country: {
            titleKey: 'Crm_Country',
            type: 'string',
            hideIf: hideTypedField,
            readonly: isReadonly,
            dependsOn: {existingAddress: clearWhenPicked('country')},
            parentPanel: 'headerRight',
            options: {
              style: styles.headerRight,
            },
          },
          zip: {
            titleKey: 'Crm_Zip',
            type: 'string',
            hideIf: hideTypedField,
            readonly: isReadonly,
            dependsOn: {existingAddress: clearWhenPicked('zip')},
            parentPanel: 'headerLeft',
            options: {style: styles.headerLeft},
          },
          mobilePhone: {
            type: 'phone',
            hideIf: () => contactInfoType !== ContactInfoType.type.MobilePhone,
          },
          fixedPhone: {
            type: 'phone',
            hideIf: () => contactInfoType !== ContactInfoType.type.FixedPhone,
          },
          email: {
            type: 'email',
            hideIf: () => contactInfoType !== ContactInfoType.type.Email,
          },
          webSite: {
            type: 'url',
            hideIf: () => contactInfoType !== ContactInfoType.type.WebSite,
          },
          formButtons: {
            type: 'object',
            widget: 'custom',
            customComponent: ContactInfoFormButtons,
          },
        },
        modelName: isLead
          ? 'com.axelor.apps.crm.db.Lead'
          : 'com.axelor.apps.base.db.Partner',
      },
      {replaceOld: true},
    );
  }, [
    formKey,
    contactInfoType,
    isLead,
    isReadonly,
    canPickAddress,
    canTypeAddress,
    excludedAddressIds,
  ]);

  return (
    <Alert
      style={styles.alert}
      visible={isVisible}
      title={title}
      cancelButtonConfig={{
        title: null,
        width: 50,
        showInHeader: true,
        onPress: () => setIsVisible(false),
      }}
      translator={I18n.t}>
      <View style={containerStyle}>
        <FormView
          styleScreen={styles.formView}
          defaultValue={defaultValue}
          /* Edits the partner's contact infos: no Partner creation, so no
             Partner create right is needed. */
          isCustom={true}
          actions={[]}
          floatingTools={false}
          formKey={formKey}
        />
      </View>
    </Alert>
  );
};
const styles = StyleSheet.create({
  headerLeft: {
    width: '100%',
    marginLeft: -5,
  },
  headerRight: {
    width: '100%',
    height: 2 * FORM_INPUT_TITLE_HEIGHT,
    marginLeft: 5,
  },
  alert: {
    maxHeight: null,
  },
  container: {
    marginTop: 15,
  },
  formView: {
    marginHorizontal: -15,
    backgroundColor: null,
  },
});

export default ContactInfoAlert;
