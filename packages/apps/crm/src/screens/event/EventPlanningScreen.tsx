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
import {Screen} from '@axelor/aos-mobile-ui';
import {
  filterChip,
  headerActionsProvider,
  PlanningView,
  useDispatch,
  usePermitted,
  useSelector,
  useTranslator,
  useTypes,
  useTypeHelpers,
} from '@axelor/aos-mobile-core';
import {fetchPlannedEvent} from '../../features/eventSlice';
import {EventPlanningFilters, PlanningEventCard} from '../../components';

function EventPlanningScreen({navigation}: any) {
  const dispatch = useDispatch();
  const I18n = useTranslator();
  const {Event} = useTypes();
  const {getItemColor} = useTypeHelpers();
  const {canCreate} = usePermitted({modelName: 'com.axelor.apps.crm.db.Event'});

  const {eventList, loadingEventList} = useSelector(state => state.event);
  const {userId} = useSelector(state => state.auth);

  const [searchValue, setSearchValue] = useState<string | undefined>();
  const [selectedTypes, setSelectedTypes] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<any[]>([]);
  const [planningDate, setPlanningDate] = useState<Date>();
  const [assigned, setAssigned] = useState<boolean>(true);
  const [selectedDay, setSelectedDay] = useState<string>();

  const filterOnStatus = useCallback(
    (list: any[]) =>
      filterChip(
        filterChip(list, selectedTypes, 'typeSelect'),
        selectedStatus,
        'statusSelect',
      ),
    [selectedStatus, selectedTypes],
  );

  const filteredList = useMemo(() => {
    if (eventList == null || eventList.length === 0) return [];

    return filterOnStatus(eventList).map(event => ({
      id: event.id,
      startDate: event.startDateTime,
      endDate: event.endDateTime,
      data: {
        id: event.id,
        subject: event.subject,
        contactPartner: event.contactPartner?.fullName,
        location: event.location,
        borderColor: getItemColor(Event?.typeSelect, event.typeSelect)
          ?.background,
        partner: event.partner?.fullName,
        eventLead: event.eventLead?.fullName,
        partnerTypeSelect: event.partner?.partnerTypeSelect,
        userId: event.user?.id,
      },
    }));
  }, [Event?.typeSelect, eventList, filterOnStatus, getItemColor]);

  const fetchItemsByMonth = useCallback(
    ({date, isAssigned}: any) => {
      setPlanningDate(date?.toDateString());
      setAssigned(isAssigned);
      dispatch(
        (fetchPlannedEvent as any)({date, isAssigned, userId, searchValue}),
      );
    },
    [dispatch, searchValue, userId],
  );

  const navigateToEvent = useCallback(
    (id: number) => {
      if (id != null) {
        navigation.navigate('EventDetailsScreen', {eventId: id});
      }
    },
    [navigation],
  );

  const renderDayEventDetails = useCallback(
    ({id, data: event}: any) => {
      if (event == null) return null;

      return (
        <PlanningEventCard
          borderLeftColor={event.borderColor}
          onPress={() => navigateToEvent(event.id)}
          id={id}
          subject={event.subject}
          contactPartner={event.contactPartner}
          location={event.location}
          partner={event.partner}
          eventLead={event.eventLead}
          partnerTypeSelect={event.partnerTypeSelect}
        />
      );
    },
    [navigateToEvent],
  );

  const renderDayEvent = useCallback(
    ({id, data: event}: any) => {
      if (event == null) return null;

      return (
        <PlanningEventCard
          borderLeftColor={event.borderColor}
          onPress={() => navigateToEvent(event.id)}
          id={id}
          subject={event.subject}
        />
      );
    },
    [navigateToEvent],
  );

  useEffect(() => {
    headerActionsProvider.registerModel('crm_event_planning', {
      actions: [
        {
          key: 'event-openEventForm',
          order: 10,
          iconName: 'calendar-plus-fill',
          title: I18n.t('Crm_CreateEvent'),
          hideIf: !canCreate,
          onPress: () =>
            navigation.navigate('EventFormScreen', {
              eventPlanningDate: selectedDay,
            }),
          showInHeader: true,
        },
      ],
    });
  }, [I18n, canCreate, selectedDay, navigation]);

  const fetchData = useMemo(
    () => ({date: planningDate, isAssigned: assigned, userId}),
    [assigned, planningDate, userId],
  );

  return (
    <Screen>
      <PlanningView
        filters={
          <EventPlanningFilters
            setSearchValue={setSearchValue}
            setSelectedStatus={setSelectedStatus}
            setSelectedTypes={setSelectedTypes}
            fetchData={fetchData}
          />
        }
        loading={loadingEventList}
        itemList={filteredList}
        renderItem={renderDayEventDetails}
        renderFullDayItem={renderDayEvent}
        fetchbyMonth={fetchItemsByMonth}
        manageAssignment
        computeAssignmentLocally={false}
        onDateChange={date =>
          setSelectedDay(new Date(`${date}T00:00:00`).toDateString())
        }
      />
    </Screen>
  );
}

export default EventPlanningScreen;
