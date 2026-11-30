import type { JSX } from "react";
import { memo } from "react";

import { LIBRARY_NAME } from "src/constants.ts";
import { useActions, useSelectorState } from "src/providers/hooks.ts";
import {
  getLibraryPlaylistSearch,
  getOrCreatePlaylistSelectors,
} from "src/selectors/selectors.ts";

import { ContentPage } from "src/components/contentpage/ContentPage.tsx";
import { ColumnSettings } from "src/components/settings/ColumnSettings.tsx";
import { SelectSettings } from "src/components/settings/SelectSettings.tsx";
import { VolumeSlider } from "src/components/settings/VolumeSlider.tsx";
import { libraryColumns } from "src/components/table/columns.ts";
import type { Column } from "src/components/table/tableTypes.ts";

const Settings = memo(function Settings(): JSX.Element {
  const actions = useActions();
  const selectorState = useSelectorState();
  const {
    columns,
    rowsPerPage,
    theme,
    libraryColumns,
    librarySortKey,
    libraryAscending,
  } = selectStateProps(selectorState);

  return (
    <ContentPage title="Settings">
      <div>
        <VolumeSlider actions={actions} />
        <ColumnSettings actions={actions} columns={columns} />
        <SelectSettings
          actions={actions}
          rowsPerPage={rowsPerPage}
          theme={theme}
          libraryColumns={libraryColumns}
          librarySortKey={librarySortKey}
          libraryAscending={libraryAscending}
        />
      </div>
    </ContentPage>
  );
});

const NO_COLUMNS = new Set<string>();

interface SettingsStateProps {
  columns: Set<string>;
  rowsPerPage: number | null;
  theme: string;
  libraryColumns: Column[];
  librarySortKey: string;
  libraryAscending: boolean;
}

function selectStateProps(
  state: ReturnType<typeof useSelectorState>,
): SettingsStateProps {
  const { account } = state;
  const { columns, rowsPerPage, theme } = account;
  const { getRouterAscending, getRouterSortKey } = getOrCreatePlaylistSelectors(
    LIBRARY_NAME,
    URLSearchParams,
    LIBRARY_NAME,
  );
  const search = getLibraryPlaylistSearch(state);
  const sortKey = getRouterSortKey(state, search);
  const ascending = getRouterAscending(state, search);
  return {
    columns: columns ?? NO_COLUMNS,
    rowsPerPage,
    theme,
    libraryColumns: libraryColumns.filter((c) => c.sortable),
    librarySortKey: sortKey,
    libraryAscending: ascending,
  };
}

export { Settings };
