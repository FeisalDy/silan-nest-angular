export interface PaginationQuery {
    page?: number;
    take?: number;
}

export interface SortingQuery<T extends string = string> {
    orderBy?: T;
    order?: 'ASC' | 'DESC';
}

export interface SearchQuery {
    q?: string;
}
