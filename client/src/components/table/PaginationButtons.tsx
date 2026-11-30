import type { JSX } from "react";
import { memo } from "react";
import { Link } from "react-router";

import styles from "src/components/table/PaginationButtons.module.css";

/* Should be an odd integer */
const MAX_PAGINATION_BUTTONS = 5;
const HALF_MAX_PAGINATION_BUTTONS = 2;

interface PaginationButtonsProps {
  currentPage: number;
  lastPage: number;
  pathname: string;
  qp: URLSearchParams;
}

const PaginationButtons = memo(function PaginationButtons(
  props: PaginationButtonsProps,
): JSX.Element | null {
  const { currentPage, lastPage, pathname } = props;
  let paginationStartIndex = currentPage - HALF_MAX_PAGINATION_BUTTONS;

  /* Handle the case where there are less than HALF_MAX_PAGINATION_BUTTONS
   * to the right of the current page */
  if (lastPage - currentPage < HALF_MAX_PAGINATION_BUTTONS) {
    paginationStartIndex -=
      HALF_MAX_PAGINATION_BUTTONS - (lastPage - currentPage);
  }

  /* Handle the cases where we are at the start of the pagination, or
   * there are less than MAX_PAGINATION_BUTTONS available */
  paginationStartIndex = Math.max(0, paginationStartIndex);

  const qp = new URLSearchParams(props.qp);
  const paginationButtons = [];
  for (let i = 0; i < MAX_PAGINATION_BUTTONS; i += 1) {
    const pageNum = paginationStartIndex + i;
    if (pageNum > lastPage) {
      break;
    }
    const className = pageNum === currentPage ? styles.active : "";
    qp.set("page", pageNum.toString());
    paginationButtons.push({
      className,
      search: qp.toString(),
      pageNum,
    });
  }
  if (paginationButtons.length <= 1) {
    return null;
  }

  const previousPageClass = currentPage === 0 ? styles.disabled : "";
  const nextPageClass = currentPage === lastPage ? styles.disabled : "";
  qp.set("page", (currentPage - 1).toString());
  const prevSearch = qp.toString();
  qp.set("page", (currentPage + 1).toString());
  const nextSearch = qp.toString();
  return (
    <div className="text-center">
      <ul className={styles.pagination}>
        <li>
          <Link
            to={{ pathname, search: prevSearch }}
            className={previousPageClass}
          >
            <i className="fa fa-chevron-left" />
          </Link>
        </li>
        {paginationButtons.map((sample) => (
          <li key={sample.pageNum}>
            <Link
              to={{ pathname, search: sample.search }}
              className={sample.className}
            >
              {sample.pageNum}
            </Link>
          </li>
        ))}
        <li>
          <Link to={{ pathname, search: nextSearch }} className={nextPageClass}>
            <i className="fa fa-chevron-right" />
          </Link>
        </li>
      </ul>
    </div>
  );
});

export { PaginationButtons };
