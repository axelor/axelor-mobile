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

import {formatDuration, formatRequestBody} from '../../src/utils/formatters';

describe('formatRequestBody', () => {
  it('keeps the plain values of a linked record', () => {
    const {formattedData} = formatRequestBody({
      pictureAnswer: {id: 812, fileName: 'photo.png', fileSize: 2048},
    });

    expect(formattedData.pictureAnswer).toEqual({
      id: 812,
      fileName: 'photo.png',
      fileSize: 2048,
    });
  });

  it('never sends the version of a linked record', () => {
    const {formattedData} = formatRequestBody({
      equipmentFamily: {id: 2, name: 'Stockage', version: 3, $version: 3},
    });

    expect(formattedData.equipmentFamily).toEqual({id: 2, name: 'Stockage'});
  });

  it('leaves out nested records and values set by the client', () => {
    const {formattedData} = formatRequestBody({
      partner: {
        id: 1,
        fullName: 'APOLLO',
        mainAddress: {id: 4, fullName: 'Paris'},
        emailAddressList: [{id: 5}],
        $attachments: 2,
        archived: null,
      },
    });

    expect(formattedData.partner).toEqual({id: 1, fullName: 'APOLLO'});
  });

  it('formats each linked record of a list the same way', () => {
    const {formattedData} = formatRequestBody({
      answerValueList: [
        {id: 7, name: 'Yes', version: 1},
        {id: 8, name: 'No', $version: 0},
      ],
      tags: ['urgent'],
    });

    expect(formattedData.answerValueList).toEqual([
      {id: 7, name: 'Yes'},
      {id: 8, name: 'No'},
    ]);
    expect(formattedData.tags).toEqual(['urgent']);
  });

  it('keeps only the id of a linked record not saved yet', () => {
    const {formattedData} = formatRequestBody({
      contract: {name: 'Draft'},
      parentEquipment: {id: null, name: 'Draft place'},
    });

    expect(formattedData.contract).toEqual({id: undefined});
    expect(formattedData.parentEquipment).toEqual({id: null});
  });

  it('keeps the name of a file picked offline next to its temporary id', () => {
    const {formattedData} = formatRequestBody({
      pictureAnswer: {id: -1000000000001, fileName: 'photo.png'},
    });

    expect(formattedData.pictureAnswer).toEqual({
      id: -1000000000001,
      fileName: 'photo.png',
    });
  });

  it('keeps an id given as text', () => {
    const {formattedData} = formatRequestBody({
      partner: {id: '18', fullName: 'APOLLO'},
    });

    expect(formattedData.partner).toEqual({id: '18', fullName: 'APOLLO'});
  });

  it('reduces an object that is not a record to an empty id', () => {
    const {formattedData} = formatRequestBody({
      plannedDate: new Date('2026-11-11T10:00:00Z'),
    });

    expect(formattedData.plannedDate).toEqual({id: undefined});
  });

  it('keeps plain values next to records in the same list', () => {
    const {formattedData} = formatRequestBody({
      mixedList: [{id: 7, name: 'Yes', version: 1}, 'text', 3],
    });

    expect(formattedData.mixedList).toEqual([{id: 7, name: 'Yes'}, 'text', 3]);
  });

  it('keeps the record fields and their matchers unchanged', () => {
    const {formattedData, matchers} = formatRequestBody(
      {id: 4, version: 1, name: 'Moniteurs', inService: true},
      'data',
    );

    expect(formattedData).toEqual({
      id: 4,
      version: 1,
      name: 'Moniteurs',
      inService: true,
    });
    expect(matchers).toEqual({
      'data.id': 'id',
      'data.version': 'version',
      'data.name': 'name',
      'data.inService': 'inService',
    });
  });
});

describe('formatDuration', () => {
  const HOUR = 60 * 60 * 1000;
  const duration = (hours, minutes = 0, seconds = 0) =>
    hours * HOUR + minutes * 60 * 1000 + seconds * 1000;

  it('pads the values with zeros', () => {
    expect(formatDuration(duration(0, 5, 3), 'HH:mm:ss')).toBe('00:05:03');
  });

  it('does not go back to 0 after an hour', () => {
    expect(formatDuration(duration(1, 5), 'HH:mm:ss')).toBe('01:05:00');
    expect(formatDuration(duration(1, 5), 'mm:ss')).toBe('65:00');
  });

  it('shows the total hours after a day and a month', () => {
    expect(formatDuration(duration(430, 10, 48), 'HH:mm:ss')).toBe('430:10:48');
    expect(formatDuration(duration(1000, 0, 1), 'HH:mm:ss')).toBe('1000:00:01');
    expect(formatDuration(duration(175, 50, 49), 'HHhmm')).toBe('175h50');
  });

  it('gives the rest to the smaller units when days are in the format', () => {
    expect(formatDuration(duration(430, 10, 48), 'dd HH:mm:ss')).toBe(
      '17 22:10:48',
    );
    expect(formatDuration(duration(1000, 30), 'ddd HHhmm')).toBe('41d 16h30');
  });

  it('keeps the text around the tokens', () => {
    expect(formatDuration(duration(2, 3), 'HHhmm')).toBe('02h03');
    expect(formatDuration(duration(26, 5), 'ddj HHhmm')).toBe('01j 02h05');
  });

  it('shows the limits of each unit', () => {
    expect(formatDuration(0, 'HH:mm:ss')).toBe('00:00:00');
    expect(formatDuration(duration(0, 59, 59), 'HH:mm:ss')).toBe('00:59:59');
    expect(formatDuration(duration(1), 'HH:mm:ss')).toBe('01:00:00');
    expect(formatDuration(duration(24), 'ddd HHhmm')).toBe('01d 00h00');
  });

  it('shows the total days after a month when months are not in the format', () => {
    expect(formatDuration(duration(24 * 40, 1), 'ddd HHhmm')).toBe('40d 00h01');
  });

  it('shows 0 for a negative or invalid duration', () => {
    expect(formatDuration(-5000, 'HH:mm:ss')).toBe('00:00:00');
    expect(formatDuration(NaN, 'HH:mm:ss')).toBe('00:00:00');
    expect(formatDuration(undefined, 'HH:mm:ss')).toBe('00:00:00');
  });
});
