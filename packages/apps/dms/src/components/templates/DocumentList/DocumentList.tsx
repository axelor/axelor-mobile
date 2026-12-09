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
import {
  headerActionsProvider,
  SearchTreeView,
  useNavigation,
  useSelector,
  useTranslator,
  usePermitted,
} from '@axelor/aos-mobile-core';
import {ChipSelect, Screen, useThemeColor} from '@axelor/aos-mobile-ui';
import {searchDocument, searchDirectory} from '../../../features/documentSlice';
import {searchDocumentApi} from '../../../api';
import {AuthorFilter, DirectoryCard} from '../../atoms';
import {DocumentActionCard} from '../../molecules';
import {useDocumentActions} from '../../../providers';
import {File} from '../../../types';

interface DocumentListProps {
  defaultParent?: any;
  isAttachedFilesList?: boolean;
  hideActions?: boolean;
  customOnPress?: (file: any) => void;
}

const DocumentList = ({
  defaultParent,
  isAttachedFilesList = false,
  hideActions = false,
  customOnPress,
}: DocumentListProps) => {
  const I18n = useTranslator();
  const Colors = useThemeColor();
  const navigation = useNavigation();
  const {getBranchActions} = useDocumentActions();
  const {canCreate} = usePermitted({modelName: 'com.axelor.dms.db.DMSFile'});
  const {mobileSettings} = useSelector(state => state.appConfig);

  const [author, setAuthor] = useState<any>(null);
  const [selectedExtensions, setSelectedExtensions] = useState<any[]>([]);
  const [parentList, setParentList] = useState<any[]>([]);

  const {
    loadingDocument,
    moreLoadingDocument,
    isListEndDocument,
    documentList,
    directoryList,
  } = useSelector(state => state.dms_document);

  const sliceParentFunctionData = useMemo(
    () => ({authorId: author?.id}),
    [author?.id],
  );

  const sliceFunctionData = useMemo(
    () => ({
      authorId: author?.id,
      extensions: selectedExtensions.map(_extension => _extension.key),
    }),
    [author?.id, selectedExtensions],
  );

  useEffect(() => {
    headerActionsProvider.registerModel('dms_all_documents', {
      actions: [
        {
          key: 'newDocument',
          order: 10,
          iconName: 'plus-lg',
          title: I18n.t('Dms_NewDocument'),
          iconColor: Colors.primaryColor.background,
          hideIf:
            !canCreate ||
            (!mobileSettings?.isFolderCreationAllowed &&
              !mobileSettings?.isFileCreationAllowed),
          onPress: () =>
            navigation.navigate('DocumentFormScreen', {
              parent: parentList.at(-1),
            }),
          showInHeader: true,
        },
      ],
    });
  }, [Colors, I18n, canCreate, mobileSettings, navigation, parentList]);

  return (
    <Screen removeSpaceOnTop={true}>
      <SearchTreeView
        parentList={directoryList}
        list={documentList}
        loading={loadingDocument}
        moreLoading={moreLoadingDocument}
        isListEnd={isListEndDocument}
        sliceParentFunction={searchDirectory}
        sliceParentFunctionData={sliceParentFunctionData}
        sliceFunction={searchDocument}
        sliceFunctionData={sliceFunctionData}
        sliceFunctionDataParentIdName="parentDirectoryId"
        sliceFunctionDataNoParentName="noParent"
        fetchBranchData={branchId =>
          searchDocumentApi({
            authorId: author?.id,
            extensions: selectedExtensions.map(_extension => _extension.key),
            parentDirectoryId: branchId,
          })
        }
        branchCondition={item => item.isDirectory}
        displayParentSearchValue={item => item.fileName}
        searchParentPlaceholder={I18n.t('Dms_ParentFolder')}
        searchPlaceholder={I18n.t('Base_Search')}
        isHideableParentSearch={false}
        parentFieldName="parent"
        renderBranch={({item}) => <DirectoryCard directory={item} />}
        getBranchActions={branch =>
          hideActions ? [] : getBranchActions(branch)
        }
        renderLeaf={({item}) => (
          <DocumentActionCard
            document={item}
            handleRefresh={() => setSelectedExtensions(current => [...current])}
            disableActions={hideActions}
            customOnPress={
              customOnPress ? () => customOnPress(item) : undefined
            }
          />
        )}
        headerChildren={<AuthorFilter author={author} setAuthor={setAuthor} />}
        chipComponent={
          <ChipSelect
            mode="multi"
            selectionItems={File.getFileExtensionList(Colors)}
            onChangeValue={setSelectedExtensions}
            showClearButton
          />
        }
        displayBreadcrumb
        defaultParent={defaultParent}
        manageParentFilter={!isAttachedFilesList}
        onParentChange={setParentList}
      />
    </Screen>
  );
};

export default DocumentList;
