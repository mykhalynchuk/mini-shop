import React from 'react';
import './Pagination.scss';

export interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    disabled?: boolean;
}

const getVisiblePages = (current: number, total: number): (number | 'ellipsis')[] => {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];

    if (current > 3) pages.push('ellipsis');

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let page = start; page <= end; page += 1) {
        pages.push(page);
    }

    if (current < total - 2) pages.push('ellipsis');

    pages.push(total);
    return pages;
};

export const Pagination: React.FC<PaginationProps> = ({
                                                          currentPage,
                                                          totalPages,
                                                          onPageChange,
                                                          disabled = false,
                                                      }) => {
    if (totalPages <= 1) return null;

    const visiblePages = getVisiblePages(currentPage, totalPages);

    return (
        <nav className="pagination" aria-label="Навігація сторінками">
            <button
                type="button"
                className="pagination__btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={disabled || currentPage <= 1}
            >
                ← Назад
            </button>

            <div className="pagination__pages">
                {visiblePages.map((item, idx) =>
                    item === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="pagination__ellipsis">
                            …
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            className={`pagination__page ${
                                item === currentPage ? 'pagination__page--active' : ''
                            }`}
                            onClick={() => onPageChange(item)}
                            disabled={disabled}
                            aria-current={item === currentPage ? 'page' : undefined}
                        >
                            {item}
                        </button>
                    )
                )}
            </div>

            <button
                type="button"
                className="pagination__btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={disabled || currentPage >= totalPages}
            >
                Далі →
            </button>
        </nav>
    );
};