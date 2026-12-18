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

import {
  checkNullString,
  HorizontalRule,
  Label,
  ThemeColors,
} from '@axelor/aos-mobile-ui';
import {
  DEFAULT_COLSPAN,
  Field,
  InputType,
  JSONObject,
  Panel,
  Widget,
} from '../types';
import {
  CustomButton,
  CustomPicker,
  CustomSearchBar,
  CustomTagList,
} from '../../components';
import {
  combinedFormula,
  createFormulaFunction,
  manageDependsOnFormula,
  reverseFormula,
} from './formula.helpers';

const getSortedModelFields = (
  metaJsonFields: any[],
  modelFieldsOrder: string[] = [],
): string[] => {
  const getRank = (modelField: string) => {
    const rank = modelFieldsOrder.indexOf(modelField);

    return rank === -1 ? modelFieldsOrder.length : rank;
  };

  return metaJsonFields
    .map(_item => _item.modelField)
    .filter((item, index, self) => self.indexOf(item) === index)
    .sort((a, b) => getRank(a) - getRank(b) || a.localeCompare(b));
};

const getMaxSequence = (metaJsonFields: any[], modelField: string): number =>
  Math.max(
    0,
    ...metaJsonFields
      .filter(_item => _item.modelField === modelField)
      .map(_item => _item.sequence ?? 0),
  );

export const mapStudioFields = (
  items: any[],
  Colors: ThemeColors,
  selectionMap: JSONObject<any[]> = {},
  modelFieldsOrder?: string[],
): {panels: JSONObject<Panel>; fields: JSONObject<Field>; defaults: any} => {
  let formFields: JSONObject<Field> = {};
  let formPanels: JSONObject<Panel> = {};
  let defaults: any = {};

  if (Array.isArray(items)) {
    const metaJsonFields = [...items];
    const modelFields = getSortedModelFields(metaJsonFields, modelFieldsOrder);
    let orderOffset = 0;

    for (const modelField of modelFields) {
      const {_fields, _panels, _defaults} = manageContentOfModel(
        metaJsonFields,
        modelField,
        Colors,
        selectionMap,
        orderOffset,
      );

      formFields = {...formFields, ..._fields};
      formPanels = {...formPanels, ..._panels};
      defaults = {...defaults, ..._defaults};
      orderOffset += getMaxSequence(metaJsonFields, modelField) + 1;
    }
  }

  return {fields: formFields, panels: formPanels, defaults};
};

const parseStudioValues = (value: any): any => {
  if (value == null || typeof value !== 'string') return value ?? {};

  try {
    return JSON.parse(value) ?? {};
  } catch {
    return {};
  }
};

export const mapFormToStudioFields = (
  fields: any[],
  formValues: any,
  object?: any,
): JSONObject<string> => {
  let items: JSONObject<string> = {};

  if (Array.isArray(fields)) {
    const metaJsonFields = [...fields];
    const modelFields = metaJsonFields
      .map(_item => _item.modelField)
      .filter((item, index, self) => self.indexOf(item) === index)
      .sort();

    for (const modelField of modelFields) {
      let panelValues: any = {};
      const keys = Object.keys(formValues);

      metaJsonFields
        .filter(_item => _item.modelField === modelField)
        .forEach(_item => {
          const fieldKey = _item.name;

          if (keys.includes(fieldKey)) {
            panelValues[fieldKey] = formValues[fieldKey];
          }
        });

      items = {
        ...items,
        [modelField]: JSON.stringify({
          ...parseStudioValues(object?.[modelField]),
          ...panelValues,
        }),
      };
    }
  }

  return items;
};

const mapStudioTypeToInputType = (type: string): InputType => {
  switch (type) {
    case 'enum':
      return 'string';
    case 'integer':
    case 'decimal':
      return 'number';
    case 'many-to-many':
    case 'one-to-many':
      return 'array';
    case 'many-to-one':
    case 'reference':
      return 'object';
    default:
      return type as InputType;
  }
};

const mapStudioWidgetToWidget = (
  widget: any,
): {widget?: Widget; inputType?: InputType} => {
  let result: {widget?: Widget; inputType?: InputType} = {};

  switch (widget) {
    case 'Email':
      result.inputType = 'email';
      break;
    case 'Url':
      result.inputType = 'url';
      break;
    case 'Html':
      result.widget = 'HTML';
      break;
    case 'Password':
      result.widget = 'password';
      break;
    case 'Drawing':
      result.widget = 'signature';
      break;
    case 'Image':
      result.widget = 'file';
      break;
    default:
      break;
  }

  return result;
};

const getWidgetAttrs = (item: any): any => {
  return item?.widgetAttrs == null ? null : JSON.parse(item.widgetAttrs);
};

const getColSpan = (widgetAttrs: any): number | undefined => {
  const colSpan = parseInt(widgetAttrs?.colSpan, 10);

  if (Number.isNaN(colSpan) || colSpan <= 0) return undefined;

  return Math.min(colSpan, DEFAULT_COLSPAN);
};

const isNarrowColSpan = (colSpan?: number): boolean => {
  return colSpan != null && colSpan < DEFAULT_COLSPAN;
};

const BootstrapMapper = {
  error: ['warning'],
  danger: ['danger'],
  info: ['info'],
  success: ['primary', 'success'],
  light: ['light', 'secondary'],
  dark: ['dark'],
};

const mapStudioCSSToLabelOptions = (
  widgetAttrs: any,
  Colors: ThemeColors,
): any => {
  const css: string = widgetAttrs?.css as string;

  let result: any = {};

  if (checkNullString(css)) return result;

  Object.entries(BootstrapMapper).forEach(([key, values]) => {
    if (Array.isArray(values) && values.some(_item => css.includes(_item))) {
      if (key === 'light') {
        result.color = Colors.secondaryColor;
      } else if (key === 'dark') {
        result.color = Colors.secondaryColor_dark;
      } else {
        result.type = key;
      }
    }
  });

  return result;
};

const isPanelCollapsible = (widgetAttrs: any): boolean => {
  return widgetAttrs?.canCollapse;
};

const isPanelTab = (widgetAttrs: any): boolean => {
  return widgetAttrs?.tab;
};

const isMultiLinesInput = (widgetAttrs: any): boolean => {
  return widgetAttrs?.multiline;
};

const hasPanelTitle = (widgetAttrs: any): boolean => {
  return (
    isPanelCollapsible(widgetAttrs) ||
    isPanelTab(widgetAttrs) ||
    !widgetAttrs?.showTitle
  );
};

/*
 * The app has no picker for the records of a Studio model, so these fields
 * are left out of the form, and their saved values are kept as they are.
 */
const isRelationToStudioModel = (item: any): boolean =>
  typeof item?.type === 'string' && item.type.startsWith('json-');

const manageContentOfModel = (
  metaJsonFields: any[],
  modelField: string,
  Colors: ThemeColors,
  selectionMap: JSONObject<any[]>,
  orderOffset: number = 0,
): {_panels: JSONObject<Panel>; _fields: JSONObject<Field>; _defaults: any} => {
  const formFields: JSONObject<Field> = {};
  const formPanels: JSONObject<Panel> = {};
  const defaults: any = {};
  let lastPanel: string | undefined;

  metaJsonFields
    .filter(_item => _item.modelField === modelField)
    .sort((a, b) => a.sequence - b.sequence)
    .filter(item => !isRelationToStudioModel(item))
    .forEach(item => {
      const widgetAttrs = getWidgetAttrs(item);
      const order = orderOffset + (item.sequence ?? 0);

      switch (item.type) {
        case 'panel':
          lastPanel = item.name;

          formPanels[item.name] = {
            titleKey: hasPanelTitle(widgetAttrs) ? item.title : null,
            order,
            colSpan: getColSpan(widgetAttrs) ?? DEFAULT_COLSPAN,
            direction: 'row',
            isCollapsible: isPanelCollapsible(widgetAttrs),
            readonly: item.readonly,
            readonlyIf: createFormulaFunction(item.readonlyIf),
            hideIf: item.hidden
              ? () => true
              : createFormulaFunction(
                  combinedFormula(
                    '||',
                    item.hideIf,
                    reverseFormula(item.showIf),
                  ),
                ),
          };
          break;
        case 'spacer':
          formPanels[item.name] = {
            titleKey: item.title,
            order,
            colSpan: getColSpan(widgetAttrs) ?? DEFAULT_COLSPAN,
            direction: 'row',
          };
          break;
        case 'label':
          formFields[item.name] = {
            titleKey: item.title,
            type: 'string',
            order,
            colSpan: getColSpan(widgetAttrs),
            parentPanel: lastPanel,
            widget: 'custom',
            hideIf: () => item.hidden,
            customComponent: () =>
              Label({
                message: item.title,
                type: 'info',
                ...mapStudioCSSToLabelOptions(widgetAttrs, Colors),
              }),
          };
          break;
        case 'separator':
          formFields[item.name] = {
            titleKey: item.title,
            type: 'string',
            order,
            parentPanel: lastPanel,
            widget: 'custom',
            hideIf: () => item.hidden,
            customComponent: () =>
              HorizontalRule({
                style: {
                  marginVertical: 5,
                  width: '60%',
                  alignSelf: 'center',
                },
              }),
          };
          break;
        case 'button':
          formFields[item.name] = {
            titleKey: item.title,
            type: 'object',
            order,
            colSpan: getColSpan(widgetAttrs),
            parentPanel: lastPanel,
            widget: 'custom',
            hideIf: () => item.hidden,
            customComponent: CustomButton,
            options: {item},
          };
          break;
        default:
          const fieldType: InputType = mapStudioTypeToInputType(item.type);
          const {widget, inputType} = mapStudioWidgetToWidget(item.widget);

          if (item.defaultValue != null) {
            defaults[item.name] = item.defaultValue;
          }

          const config: Field = {
            titleKey: item.title,
            helperKey: item.help,
            type: inputType || fieldType,
            required: item.required,
            requiredIf: createFormulaFunction(item.requiredIf),
            readonly: item.readonly,
            readonlyIf: createFormulaFunction(item.readonlyIf),
            hideIf: item.hidden
              ? () => true
              : createFormulaFunction(
                  combinedFormula(
                    '||',
                    item.hideIf,
                    reverseFormula(item.showIf),
                  ),
                ),
            order,
            colSpan: getColSpan(widgetAttrs),
            parentPanel: lastPanel,
            widget: widget,
          };

          if (item.type === 'integer') {
            config.validationOptions = {
              integer: {},
            };
            config.options = {scale: 0};
          }

          if (item.type === 'decimal' && item.scale != null) {
            config.options = {scale: item.scale};
          }

          if (isMultiLinesInput(widgetAttrs)) {
            config.options = {multiline: true, adjustHeightWithLines: true};
          }

          if (
            item.isSelectionField ||
            !checkNullString(item.selection) ||
            item.type === 'enum'
          ) {
            config.widget = 'custom';
            config.customComponent = CustomPicker;
            config.options = {
              item,
              selection: selectionMap?.[item.selection],
              multiLineLabels: isNarrowColSpan(config.colSpan),
              popup: isNarrowColSpan(config.colSpan),
            };
          }

          if (fieldType === 'array') {
            config.colSpan = undefined;
            config.widget = 'custom';
            config.customComponent = CustomTagList;
            config.options = {
              targetModel: item.targetModel,
              item,
            };
          }

          if (fieldType === 'object') {
            if (widget === 'signature') {
              config.colSpan = undefined;
              config.options = {popup: true};
            } else if (widget === 'file') {
              config.colSpan = undefined;
              config.options = {returnBase64String: false};
            } else {
              config.widget = 'custom';
              config.customComponent = CustomSearchBar;
              config.options = {item};
            }
          }

          if (item.valueExpr != null) {
            config.dependsOn = manageDependsOnFormula(
              item.valueExpr,
              metaJsonFields,
            );
          }

          if (
            item.type === 'date' ||
            item.type === 'datetime' ||
            item.type === 'time'
          ) {
            config.options = {popup: true};
          }

          formFields[item.name] = config;

          break;
      }
    });

  return {_fields: formFields, _panels: formPanels, _defaults: defaults};
};
