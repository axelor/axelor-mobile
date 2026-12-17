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

import React, {useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet} from 'react-native';
import {ObjectCard, ProgressBar} from '@axelor/aos-mobile-ui';
import {
  DateDisplay,
  useIsFocused,
  useTranslator,
  useTypes,
  useTypeHelpers,
} from '@axelor/aos-mobile-core';
import {searchControlEntrySampleApi} from '../../../api';

interface ControlEntryCardProps {
  style?: any;
  onPress?: () => void;
  sampleCount?: number;
  entryDateTime?: string;
  statusSelect?: number;
  name?: string;
  controlEntryId?: number;
}
const ControlEntryCard = ({
  style,
  onPress,
  sampleCount,
  entryDateTime,
  statusSelect,
  name,
  controlEntryId,
}: ControlEntryCardProps) => {
  const I18n = useTranslator();
  const isFocused = useIsFocused();
  const {ControlEntry, ControlEntrySample} = useTypes();
  const {getItemColor} = useTypeHelpers();

  const isMounted = useRef(true);

  const [numberSampleFilled, setNumberSampleFilled] = useState<number>(0);

  useEffect(() => {
    if (!isFocused) return;

    isMounted.current = true;

    searchControlEntrySampleApi({controlEntryId: controlEntryId})
      .then(response => {
        if (isMounted.current) {
          if (Array.isArray(response?.data?.data)) {
            const controlEntrySampleList: any[] = response.data.data;
            const total = controlEntrySampleList.length;
            const notControlled = controlEntrySampleList.filter(
              sample =>
                sample.resultSelect ===
                ControlEntrySample?.resultSelect.NotControlled,
            ).length;
            setNumberSampleFilled(100 - (notControlled / total) * 100);
          } else {
            setNumberSampleFilled(0);
          }
        }
      })
      .catch(() => {
        if (isMounted.current) {
          setNumberSampleFilled(0);
        }
      });

    return () => {
      isMounted.current = false;
    };
  }, [ControlEntrySample?.resultSelect, controlEntryId, isFocused]);

  const borderStyle = useMemo(() => {
    return getStyles(
      getItemColor(ControlEntry?.statusSelect, statusSelect)?.background,
    )?.border;
  }, [ControlEntry?.statusSelect, getItemColor, statusSelect]);

  return (
    <ObjectCard
      style={[borderStyle, style]}
      onPress={onPress}
      showArrow={false}
      leftContainerFlex={2}
      upperTexts={{
        items: [
          {displayText: name, isTitle: true},
          {
            displayText: `${I18n.t('Quality_SampleCount')} : ${sampleCount}`,
          },
        ],
      }}
      sideBadges={{
        style: styles.badgeContainer,
        items: [
          {customComponent: <DateDisplay date={entryDateTime!} size={15} />},
          {
            customComponent: (
              <ProgressBar
                value={numberSampleFilled}
                showPercent={false}
                height={15}
                styleTxt={styles.textProgressBar}
              />
            ),
          },
        ],
      }}
    />
  );
};

const getStyles = (color: string) =>
  StyleSheet.create({
    border: {
      borderLeftWidth: 7,
      borderLeftColor: color,
    },
  });

const styles = StyleSheet.create({
  badgeContainer: {
    gap: 4,
    alignItems: 'flex-end',
  },
  textProgressBar: {
    display: 'none',
  },
});

export default ControlEntryCard;
