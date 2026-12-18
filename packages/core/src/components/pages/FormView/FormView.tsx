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
import {StyleSheet, View} from 'react-native';
import {
  Button,
  KeyboardAvoidingScrollView,
  Screen,
  useThemeColor,
  WarningCard,
} from '@axelor/aos-mobile-ui';
import {useDispatch, useSelector, useStoreState} from '../../../redux/hooks';
import {useFieldsPermissions, usePermitted} from '../../../permissions';
import {areObjectsEquals, isEmpty} from '../../../utils';
import {clearRecord} from '../../../features/formSlice';
import {useTranslator} from '../../../i18n';
import {
  Action,
  DisplayField,
  DisplayPanel,
  FormatedAction,
  getActionConfig,
  getConfigItems,
  getFields,
  getZIndexMap,
  getValidationErrors,
  getZIndexStyle,
  isField,
  mapErrorWithTranslationKey,
  sortContent,
  updateRequiredFieldsOfConfig,
  useFormConfig,
  validateSchema,
} from '../../../forms';
import {Field as FieldComponent, Panel as PanelComponent} from './Components';
import {ConstraintsValidatorPopup} from './Alerts';
import {FloatingTools} from './Buttons';

interface FormProps {
  style?: any;
  defaultValue?: any;
  creationDefaultValue?: any;
  formKey: string;
  isCustom?: boolean;
  actions: Action[];
  floatingTools?: boolean;
  defaultEditMode?: boolean;
  styleScreen?: any;
  hideButtonBackground?: boolean;
  hideFormBackground?: boolean;
}

const FormView = ({
  style,
  defaultValue,
  creationDefaultValue,
  formKey,
  isCustom = false,
  actions: _actions,
  floatingTools = true,
  defaultEditMode = false,
  styleScreen,
  hideButtonBackground = false,
  hideFormBackground = false,
}: FormProps) => {
  const I18n = useTranslator();
  const Colors = useThemeColor();
  const dispatch = useDispatch();

  const {config} = useFormConfig(formKey);

  const storeState = useStoreState();
  const {record} = useSelector(state => state.form);
  const {canCreate, canDelete, readonly} = usePermitted({
    modelName: config?.modelName,
  });

  const [object, setObject] = useState<any>(
    defaultValue ?? creationDefaultValue ?? {},
  );
  const [errors, setErrors] = useState<any[]>();
  const [isReadonly, setIsReadonly] = useState<boolean>(
    floatingTools && !defaultEditMode,
  );
  const [buttonHeight, setButtonHeight] = useState<number>(0);

  const formContent: (DisplayPanel | DisplayField)[] = useMemo(
    () => sortContent(config),
    [config],
  );

  const configItems: (DisplayPanel | DisplayField)[] = useMemo(
    () => (config == null ? [] : getConfigItems(config)),
    [config],
  );

  const configFields: DisplayField[] = useMemo(
    () => (config == null ? [] : getFields(config)),
    [config],
  );

  const zIndexMap: {[key: string]: number} = useMemo(
    () => getZIndexMap(configItems),
    [configItems],
  );

  const fieldKeys: string[] = useMemo(
    () => configFields.map(_field => _field.key),
    [configFields],
  );

  const fieldPermissions = useFieldsPermissions({
    modelName: config?.modelName,
    fieldNames: fieldKeys,
  });

  const permissionOfKey = useMemo(
    () => Object.fromEntries(fieldPermissions.map(_p => [_p.key, _p])),
    [fieldPermissions],
  );

  const dependentFields: DisplayField[] = useMemo(
    () => configFields.filter(_field => _field.dependsOn != null),
    [configFields],
  );

  const isCreation = useMemo(
    () => !isCustom && object?.id == null,
    [isCustom, object?.id],
  );

  const isDirty = useMemo(
    () => isCreation || !areObjectsEquals(defaultValue, object),
    [defaultValue, isCreation, object],
  );

  useEffect(() => {
    mapErrorWithTranslationKey();
  }, []);

  useEffect(() => {
    dispatch(clearRecord());
  }, [dispatch]);

  useEffect(() => {
    setObject((_current: any) => {
      if (isEmpty(record)) {
        const _default = defaultValue ?? creationDefaultValue ?? {};
        if (_default == null || areObjectsEquals(_current, _default)) {
          return _current;
        } else {
          return _default;
        }
      }

      if (_current === record) {
        return _current;
      } else {
        return record;
      }
    });
  }, [creationDefaultValue, defaultValue, isCreation, record]);

  const handleFieldChange = useCallback(
    (newValue: any, fieldName?: string) => {
      setObject((_current: any) => {
        if (fieldName != null && _current?.[fieldName] === newValue)
          return _current;

        const _value = fieldName != null ? {[fieldName]: newValue} : newValue;

        let updatedObject = {...(_current ?? {}), ...(_value ?? {})};

        Object.entries(_value).forEach(([_f, _v]) => {
          dependentFields
            .filter(_field => Object.keys(_field.dependsOn!).includes(_f))
            .forEach(_field => {
              updatedObject[_field.key] = _field.dependsOn![_f]({
                newValue: _v,
                storeState,
                objectState: updatedObject,
                dispatch,
              });
            });
        });

        return updatedObject;
      });
    },
    [dependentFields, dispatch, storeState],
  );

  const isButtonAuthorized = useCallback(
    (_action: Action) => {
      switch (_action.type) {
        case 'create':
          return canCreate;
        case 'update':
          return !readonly;
        case 'delete':
          return canDelete;
        default:
          return true;
      }
    },
    [canCreate, canDelete, readonly],
  );

  const toggleReadonlyMode = () => {
    setIsReadonly(currentState => !currentState);
  };

  const handleReset = useCallback(() => {
    setObject((isCreation ? creationDefaultValue : defaultValue) ?? {});
  }, [creationDefaultValue, defaultValue, isCreation]);

  const handleValidate = useCallback(
    (_action: (_v: any) => void, needValidation: boolean = false) => {
      if (needValidation) {
        // Same required fields as the actions: hidden ones are not required
        return validateSchema(
          updateRequiredFieldsOfConfig(config, {
            objectState: object,
            storeState,
          }),
          object,
        )
          .then(() => _action(object))
          .catch(_error => {
            setErrors(getValidationErrors(_error));
          });
      }

      return new Promise<void>(resolve => {
        _action(object);
        resolve();
      });
    },
    [config, object, storeState],
  );

  const actions: FormatedAction[] = useMemo(() => {
    if (!Array.isArray(_actions) || _actions.length === 0) return [];

    return _actions
      .filter(
        _action =>
          isButtonAuthorized(_action) &&
          _action.hideIf?.({objectState: object, storeState}) !== true,
      )
      .map(_action =>
        getActionConfig(
          _action,
          config,
          {
            handleObjectChange: setObject,
            objectState: object,
            storeState,
            dispatch,
            handleReset,
          },
          I18n,
        ),
      );
  }, [
    I18n,
    _actions,
    config,
    dispatch,
    handleReset,
    isButtonAuthorized,
    object,
    storeState,
  ]);

  const renderAction = (_action: FormatedAction) => {
    const onPress = () =>
      handleValidate(() => {
        _action.onPress();
        if (_action.readonlyAfterAction) toggleReadonlyMode();
      }, _action.needValidation);

    if (_action.customComponent) {
      return React.cloneElement(_action.customComponent, {
        key: _action.key,
        onPress: onPress,
        objectState: object,
        handleObjectChange: setObject,
        disabled: _action.isDisabled,
      });
    }

    return (
      <Button
        key={_action.key}
        iconName={_action.iconName}
        color={_action.color}
        title={_action.title}
        onPress={onPress}
        disabled={_action.isDisabled}
      />
    );
  };

  const isGlobalReadonly = useMemo(
    () =>
      isReadonly ||
      (config?.readonlyIf?.({objectState: object, storeState}) ?? false),
    [config, isReadonly, object, storeState],
  );

  const renderItem = (
    item: DisplayPanel | DisplayField,
    parentReadonly: boolean = false,
  ) => {
    if (isField(item)) {
      const _field = item as DisplayField;
      const permission = permissionOfKey[_field.key];

      if (
        permission?.hidden ||
        _field.hideIf?.({objectState: object, storeState})
      )
        return null;

      return (
        <FieldComponent
          key={`${_field.key} - ${_field.order}`}
          handleFieldChange={handleFieldChange}
          _field={_field}
          object={object}
          storeState={storeState}
          permission={permission}
          parentReadonly={parentReadonly}
          zIndex={zIndexMap[_field.key] ?? 0}
        />
      );
    }

    return (
      <PanelComponent
        key={`${item.key} - ${item.order}`}
        renderItem={renderItem}
        _panel={item as DisplayPanel}
        object={object}
        storeState={storeState}
        parentReadonly={parentReadonly}
        zIndex={zIndexMap[item.key] ?? 0}
      />
    );
  };

  if (config == null)
    return (
      <View>
        <WarningCard errorMessage={I18n.t('Base_FormNotFound')} />
      </View>
    );

  if (!isCustom && object?.id == null && !canCreate)
    return (
      <View>
        <WarningCard errorMessage={I18n.t('Base_FormMissingCreateAccess')} />
      </View>
    );

  return (
    <Screen
      hideButtonBackground={hideButtonBackground}
      fixedItems={
        <View
          onLayout={({nativeEvent}) => {
            setButtonHeight(nativeEvent.layout.height);
          }}>
          {isReadonly
            ? undefined
            : actions
                .filter(_action => !floatingTools || _action.type === 'custom')
                .map(renderAction)}
        </View>
      }
      style={styleScreen}>
      <KeyboardAvoidingScrollView
        keyboardOffset={{ios: 70, android: 100}}
        style={styles.scroll}>
        {Array.isArray(errors) && (
          <ConstraintsValidatorPopup
            onContinue={() => setErrors(undefined)}
            errors={errors}
          />
        )}
        <View
          style={[
            styles.container,
            hideFormBackground
              ? undefined
              : [styles.wrapper, {backgroundColor: Colors.backgroundColor}],
            style,
            getZIndexStyle(5),
          ]}>
          {formContent.map(_i => renderItem(_i, isGlobalReadonly))}
        </View>
      </KeyboardAvoidingScrollView>
      <FloatingTools
        hideIf={!floatingTools}
        style={{bottom: buttonHeight + 20}}
        toggleReadonly={toggleReadonlyMode}
        actions={actions}
        isCreation={isCreation}
        onCreate={() => setObject(creationDefaultValue)}
        onReset={handleReset}
        onPressWrapper={handleValidate}
        isDirty={isDirty}
        defaultOpenValue={defaultEditMode}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: {
    height: null,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 125,
  },
  wrapper: {
    borderRadius: 12,
    width: '92%',
    alignSelf: 'center',
    paddingVertical: 10,
    paddingBottom: 10,
    marginBottom: 125,
  },
});

export default FormView;
