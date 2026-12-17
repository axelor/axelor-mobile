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

import React, {useMemo} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import {Color, ThemeColors, useThemeColor} from '../../../theme';
import {Card, Icon, Text} from '../../atoms';

const REMOVE_HIT_SLOP = {top: 8, bottom: 8, left: 4, right: 8};

interface Item {
  color: Color;
  title: string;
  key: string | number;
}

interface MultiValuePickerButtonProps {
  style?: any;
  onPress: () => void;
  listItem: Item[];
  onPressItem?: (item: Item) => void;
  placeholder?: string;
  readonly?: boolean;
  wrapItems?: boolean;
}

const MultiValuePickerButton = ({
  style,
  placeholder,
  onPress = () => {},
  listItem,
  onPressItem = () => {},
  readonly = false,
  wrapItems = false,
}: MultiValuePickerButtonProps) => {
  const Colors = useThemeColor();

  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      testID="multiValuePickerButtonTouchable">
      <Card style={[styles.container, style]}>
        <View
          style={[styles.listItemContainer, wrapItems && styles.wrapContainer]}>
          {listItem && listItem.length > 0
            ? listItem.map((item, index) => (
                <View
                  key={index}
                  style={[styles.cardItem, getItemColor(item.color)]}
                  testID="multiValuePickerBadge">
                  <Text
                    style={[styles.text, wrapItems && styles.wrapText]}
                    fontSize={14}
                    numberOfLines={1}
                    textColor={
                      item.color.foreground || Colors.primaryColor.foreground
                    }>
                    {item.title}
                  </Text>
                  {!readonly && (
                    <TouchableOpacity
                      onPress={() => onPressItem(item)}
                      hitSlop={REMOVE_HIT_SLOP}
                      activeOpacity={0.9}
                      testID="multiValuePickerRemoveTouchable">
                      <Icon
                        name="x-lg"
                        color={item.color.foreground}
                        size={14}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              ))
            : placeholder && (
                <Text
                  textColor={Colors.placeholderTextColor}
                  style={styles.placeHolder}
                  numberOfLines={1}>
                  {placeholder}
                </Text>
              )}
        </View>
        <Icon
          name="chevron-down"
          color={Colors.secondaryColor_dark.background}
        />
      </Card>
    </TouchableOpacity>
  );
};

const getItemColor = (color: Color) => ({
  backgroundColor: color.background_light,
  borderColor: color.background,
});

const getStyles = (Colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      paddingLeft: 10,
      paddingRight: 15,
    },
    text: {
      textAlign: 'center',
      marginRight: 5,
      maxWidth: 100,
    },
    placeHolder: {
      paddingLeft: 4,
      fontSize: 15,
    },
    listItemContainer: {
      flexDirection: 'row',
      marginLeft: -5,
      overflow: 'hidden',
      width: '90%',
    },
    wrapContainer: {
      flexWrap: 'wrap',
      rowGap: 5,
      paddingVertical: 8,
    },
    wrapText: {
      maxWidth: 200,
    },
    cardItem: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 2,
      borderRadius: 14,
      elevation: 3,
      shadowOpacity: 0.5,
      shadowColor: Colors.secondaryColor.background,
      shadowOffset: {width: 0, height: 0},
      marginLeft: 5,
      paddingHorizontal: 7,
      height: 22,
    },
  });

export default MultiValuePickerButton;
