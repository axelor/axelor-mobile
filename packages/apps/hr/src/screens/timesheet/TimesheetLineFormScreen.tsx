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

import React, {useCallback, useEffect, useMemo} from 'react';
import {
  formatDate,
  FormView,
  headerActionsProvider,
  useDispatch,
  useSelector,
} from '@axelor/aos-mobile-core';
import {
  createTimesheetLine,
  updateTimesheetLine,
} from '../../features/timesheetLineSlice';
import {updateProject} from '../../features/projectSlice';

const TimesheetLineFormScreen = ({route, navigation}: any) => {
  const {
    timesheetId,
    timesheetLine,
    date,
    creationDefaultValue: creationValues,
  } = route?.params ?? {};
  const _dispatch = useDispatch();

  const {user} = useSelector(state => state.user);

  const createTimesheetLineAPI = useCallback(
    (objectState: any, dispatch: any) => {
      dispatch(
        (createTimesheetLine as any)({
          timesheetLine: {
            ...objectState,
            timesheetId,
            projectId: objectState.project?.id,
            projectTaskId: objectState.projectTask?.id,
            manufOrderId: objectState.manufOrder?.id,
            operationOrderId: objectState.operationOrder?.id,
            productId: objectState.product?.id,
          },
        }),
      ).then(() => navigation.goBack());
    },
    [navigation, timesheetId],
  );

  const updateTimesheetLineAPI = useCallback(
    (objectState: any, dispatch: any) => {
      dispatch(
        (updateTimesheetLine as any)({
          timesheetId,
          timesheetLineId: objectState?.id,
          timesheetLine: {
            ...objectState,
            projectId: objectState.project?.id,
            projectTaskId: objectState.projectTask?.id,
            manufOrderId: objectState.manufOrder?.id,
            operationOrderId: objectState.operationOrder?.id,
            productId: objectState.product?.id,
          },
        }),
      ).then(() => navigation.goBack());
    },
    [navigation, timesheetId],
  );

  const defaultValue = useMemo(
    () =>
      timesheetLine != null ? {...timesheetLine, useDuration: true} : null,
    [timesheetLine],
  );

  const creationDefaultValue = useMemo(
    () => ({
      date: date ?? formatDate(new Date(), 'YYYY-MM-DD'),
      product: user?.employee?.product,
      useDuration: true,
      ...creationValues,
    }),
    [creationValues, date, user],
  );

  useEffect(() => {
    const project = timesheetLine?.project ?? creationValues?.project;

    if (project != null) _dispatch(updateProject(project));
  }, [creationValues?.project, _dispatch, timesheetLine?.project]);

  useEffect(() => {
    headerActionsProvider.registerModel('hr_timesheetLine_details', {
      model: 'com.axelor.apps.hr.db.TimesheetLine',
      modelId: timesheetLine?.id,
    });
  }, [timesheetLine?.id]);

  return (
    <FormView
      formKey="hr_TimesheetLine"
      defaultValue={defaultValue}
      creationDefaultValue={creationDefaultValue}
      defaultEditMode
      actions={[
        {
          key: 'create-timesheetLine',
          type: 'create',
          needValidation: true,
          needRequiredFields: true,
          hideIf: () => timesheetLine != null,
          customAction: ({objectState, dispatch}) => {
            return createTimesheetLineAPI(objectState, dispatch);
          },
        },
        {
          key: 'update-timesheetLine',
          type: 'update',
          needValidation: true,
          needRequiredFields: true,
          hideIf: () => timesheetLine == null,
          customAction: ({objectState, dispatch}) => {
            return updateTimesheetLineAPI(objectState, dispatch);
          },
        },
      ]}
    />
  );
};

export default TimesheetLineFormScreen;
