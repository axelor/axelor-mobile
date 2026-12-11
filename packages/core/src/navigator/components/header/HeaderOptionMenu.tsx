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
import {Dimensions, StyleSheet, View} from 'react-native';
import {Card, DropdownMenu, DropdownMenuItem} from '@axelor/aos-mobile-ui';
import {ActionType, GenericHeaderActions} from '../../../header';
import {useSelector} from '../../../redux/hooks';
import HeaderOptionMenuItem from './HeaderOptionMenuItem';

const SMALLEST_WINDOW_WIDTH = 300;
// A constant default, so the effect that resolves the generic actions does not run after every render
const NO_GENERIC_ACTIONS: GenericHeaderActions = {};

interface HeaderOptionMenuProps {
  model?: string;
  modelId?: number;
  actions?: ActionType[];
  genericActions?: GenericHeaderActions;
  options?: {[key: string]: any};
}

const HeaderOptionMenu = ({
  model,
  modelId,
  actions = [],
  genericActions = NO_GENERIC_ACTIONS,
  options,
}: HeaderOptionMenuProps) => {
  const {mobileSettings} = useSelector(state => state.appConfig);

  const collapseMenuItems = useMemo(
    () => Dimensions.get('window').width <= SMALLEST_WINDOW_WIDTH,
    [],
  );

  const MenuItem = useMemo(
    () => (collapseMenuItems ? DropdownMenuItem : HeaderOptionMenuItem),
    [collapseMenuItems],
  );

  const [visibleGenericActions, setVisibleGenericActions] = useState<any[]>([]);
  const [activePopupKey, setActivePopupKey] = useState<string | null>(null);

  useEffect(() => {
    const getVisibleGenericActions = async () => {
      const _genericActions = await Promise.all(
        Object.entries(genericActions).map(
          async ([key, func]) =>
            await func({
              model,
              modelId,
              options: options?.[key],
              config: mobileSettings?.apps,
            } as any),
        ),
      );
      setVisibleGenericActions(_genericActions ?? []);
    };

    getVisibleGenericActions();
  }, [genericActions, mobileSettings?.apps, model, modelId, options]);

  const allActions: ActionType[] = useMemo(
    () =>
      [...actions, ...visibleGenericActions]
        .filter(_action => !_action.hideIf)
        .sort((a, b) => a.order - b.order)
        .map(_a =>
          _a.popupComponent
            ? {
                ..._a,
                onPress: () => {
                  _a.onPress?.();
                  setActivePopupKey(_a.key);
                },
              }
            : _a,
        ),
    [actions, visibleGenericActions],
  );

  const headerActions = useMemo(
    () => allActions.filter(_action => _action.showInHeader).slice(0, 2),
    [allActions],
  );

  const menuActions = useMemo(
    () =>
      allActions.filter(
        _action => !headerActions.some(_header => _header.key === _action.key),
      ),
    [allActions, headerActions],
  );

  const HeaderItemList = useMemo(
    () =>
      headerActions.map((_action, index) => (
        <MenuItem
          key={_action.key + index}
          icon={_action.iconName}
          color={_action.iconColor!}
          indicator={_action.indicator}
          placeholder={_action.title}
          hideIf={_action.hideIf!}
          disableIf={_action.disableIf}
          onPress={_action.onPress}
          customComponent={_action.customComponent}
        />
      )),
    [MenuItem, headerActions],
  );

  const MenuItemList = useMemo(
    () =>
      menuActions.map((_action, index) => (
        <DropdownMenuItem
          key={_action.key + index}
          icon={_action.iconName}
          indicator={_action.indicator}
          placeholder={_action.title}
          hideIf={_action.hideIf}
          disableIf={_action.disableIf}
          onPress={_action.onPress}
          customComponent={_action.customComponent}
        />
      )),
    [menuActions],
  );

  const renderIconWrapper = useCallback(
    (icon: React.ReactElement) => (
      <Card style={styles.dropdownTrigger}>{icon}</Card>
    ),
    [],
  );

  const renderPopups = useCallback(() => {
    return allActions.map(({key, popupComponent}) =>
      popupComponent ? (
        <React.Fragment key={key}>
          {popupComponent({
            visible: key === activePopupKey,
            onClose: () => setActivePopupKey(null),
          })}
        </React.Fragment>
      ) : null,
    );
  }, [activePopupKey, allActions]);

  if (allActions.length === 0) {
    return null;
  }

  if (collapseMenuItems) {
    return (
      <View style={styles.container}>
        <DropdownMenu iconWrapper={renderIconWrapper}>
          {[...HeaderItemList, ...MenuItemList]}
        </DropdownMenu>
        {renderPopups()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {HeaderItemList}
      {menuActions.length !== 0 && (
        <DropdownMenu iconWrapper={renderIconWrapper}>
          {MenuItemList}
        </DropdownMenu>
      )}
      {renderPopups()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 15,
  },
  dropdownTrigger: {
    marginLeft: 8,
    padding: 10,
    borderRadius: 10,
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingRight: 10,
    paddingVertical: 10,
  },
});

export default HeaderOptionMenu;
