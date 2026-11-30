import type { JSX } from "react";
import { memo } from "react";
import { Link } from "react-router";

import styles from "src/components/table/Table.module.css";
import type { Column as ColumnDef } from "src/components/table/tableTypes.ts";

interface ColumnProps {
  column: ColumnDef;
  sortKey?: string;
  ascending?: boolean;
  pathname: string;
  qp: URLSearchParams;
}

const Column = memo(function Column({
  column,
  sortKey,
  ascending,
  pathname,
  qp: baseQp,
}: ColumnProps): JSX.Element {
  const { sortable, title, attribute } = column;
  if (!sortable || attribute === undefined) {
    return <th>{title}</th>;
  }

  const qp = new URLSearchParams(baseQp);
  qp.set("page", "0");

  let iconClass;
  if (sortKey === attribute) {
    if (ascending) {
      qp.set("order", "desc");
      iconClass = `fa fa-sort-asc ${styles.tableSortableIcon}`;
    } else {
      qp.set("order", "asc");
      iconClass = `fa fa-sort-desc ${styles.tableSortableIcon}`;
    }
  } else {
    qp.set("sortKey", attribute);
    iconClass = `fa fa-sort ${styles.tableSortableIcon}`;
  }

  return (
    <th>
      <Link
        className={styles.tableSortable}
        to={{ pathname, search: qp.toString() }}
      >
        {title}
        <i className={iconClass} />
      </Link>
    </th>
  );
});

export { Column };
